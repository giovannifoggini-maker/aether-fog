#define LILYGO_LGFX_USE_T_EMBED
#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <Update.h>
#include <FastLED.h>
#include <LilyGo_LovyanGFX.h>
#include <mbedtls/sha256.h>
#include <cctype>
#include <cstdio>
#include <cstring>
#include <time.h>
#include "secrets.h"

#ifndef FOGLABS_WIFI_SSID
#define FOGLABS_WIFI_SSID ""
#endif
#ifndef FOGLABS_WIFI_PASSWORD
#define FOGLABS_WIFI_PASSWORD ""
#endif
#ifndef FOGLABS_AUTH_TOKEN
#define FOGLABS_AUTH_TOKEN ""
#endif

// FogLabs OS is a lightweight, non-offensive dashboard for the original
// LILYGO T-Embed (not the CC1101 variant). It exposes status + authenticated
// OTA only. Arbitrary GPIO, radio operations and USB-HID automation are absent.
static constexpr char FW_VERSION[] = "1.0.0";
static constexpr uint32_t WIFI_TIMEOUT_MS = 18000;
static constexpr size_t MAX_OTA_BYTES = 3U * 1024U * 1024U;
static constexpr uint8_t LED_DATA_PIN = 39;
static constexpr uint8_t LED_CLOCK_PIN = 40;
static constexpr uint8_t LED_COUNT = 7;
static constexpr uint8_t ENCODER_A_PIN = 2;
static constexpr uint8_t ENCODER_B_PIN = 1;
static constexpr uint8_t ENCODER_BUTTON_PIN = 0;

LilyGo_T_Embed display;
CRGB ringLeds[LED_COUNT];
WebServer server(80);
const char* requestHeaders[] = {"Authorization", "X-Firmware-SHA256"};

static constexpr int8_t QUAD_TABLE[16] = {
  0, -1, 1, 0,
  1, 0, 0, -1,
  -1, 0, 0, 1,
  0, 1, -1, 0
};
uint8_t lastEncoderState = 0;
int8_t encoderAccumulator = 0;
uint8_t selectedPage = 0;
uint8_t ledBrightness = 48;
bool ledDemo = true;
bool buttonWasDown = false;
uint32_t lastDrawAt = 0;
uint32_t lastLedAt = 0;
uint8_t ledPhase = 0;

bool otaAuthorized = false;
bool otaStarted = false;
bool otaFinished = false;
bool otaHashInitialized = false;
size_t otaBytesReceived = 0;
String otaExpectedSha;
String otaError;
mbedtls_sha256_context otaShaContext;

bool tokenConfigured() {
  const size_t len = strlen(FOGLABS_AUTH_TOKEN);
  return len >= 32 && len <= 128 && strncmp(FOGLABS_AUTH_TOKEN, "SOSTITUISCI_", 12) != 0;
}

bool constantTimeEqual(const String& a, const String& b) {
  if (a.length() != b.length()) return false;
  uint8_t diff = 0;
  for (size_t i = 0; i < a.length(); ++i) diff |= static_cast<uint8_t>(a[i]) ^ static_cast<uint8_t>(b[i]);
  return diff == 0;
}

bool authorized() {
  if (!tokenConfigured()) return false;
  return constantTimeEqual(server.header("Authorization"), String("Bearer ") + FOGLABS_AUTH_TOKEN);
}

void sendUnauthorized() {
  server.send(401, "application/json", "{\"ok\":false,\"error\":\"Unauthorized\"}");
}

String jsonEscape(const String& value) {
  String out;
  out.reserve(value.length() + 8);
  for (size_t i = 0; i < value.length(); ++i) {
    const char c = value[i];
    if (c == '"' || c == '\\') out += '\\';
    if (static_cast<uint8_t>(c) >= 0x20) out += c;
  }
  return out;
}

void updateLeds() {
  if (!ledDemo) {
    FastLED.clear(true);
    return;
  }
  for (uint8_t i = 0; i < LED_COUNT; ++i) {
    const uint8_t level = static_cast<uint8_t>(24 + ((i * 19 + ledPhase) % 72));
    ringLeds[i] = CRGB(level, static_cast<uint8_t>(level * 0.48f), static_cast<uint8_t>(level * 0.12f));
  }
  FastLED.setBrightness(ledBrightness);
  FastLED.show();
}

void drawHeader(const char* title) {
  display.fillScreen(TFT_BLACK);
  display.fillRect(0, 0, 320, 27, 0x2104);
  display.setTextColor(0xFBE0, 0x2104);
  display.setTextSize(2);
  display.setCursor(9, 6);
  display.print("FOGLABS");
  display.setTextSize(1);
  display.setTextColor(TFT_WHITE, 0x2104);
  display.setCursor(222, 10);
  display.print("T-EMBED OS");
  display.drawFastHLine(8, 31, 304, 0xA3A3);
  display.setTextColor(0xFBE0, TFT_BLACK);
  display.setTextSize(2);
  display.setCursor(10, 40);
  display.print(title);
}

void drawHome() {
  drawHeader("CONTROL CENTER");
  display.setTextSize(1);
  display.setTextColor(TFT_WHITE, TFT_BLACK);
  display.setCursor(12, 72);
  display.print("DEVICE  : LILYGO T-EMBED / ESP32-S3");
  display.setCursor(12, 88);
  display.print("DISPLAY : ST7789V  320 x 170");
  display.setCursor(12, 104);
  display.print("WIFI    : ");
  display.print(WiFi.status() == WL_CONNECTED ? "CONNECTED" : (strlen(FOGLABS_WIFI_SSID) ? "CONNECTING / OFFLINE" : "NOT CONFIGURED"));
  display.setCursor(12, 120);
  display.print("HEAP    : "); display.print(ESP.getFreeHeap() / 1024); display.print(" KB");
  display.setCursor(12, 144);
  display.setTextColor(0xFBE0, TFT_BLACK);
  display.print("ROTATE: MENU   PRESS: OPEN / SELECT");
}

void drawWifi() {
  drawHeader("NETWORK STATUS");
  display.setTextSize(1);
  display.setTextColor(TFT_WHITE, TFT_BLACK);
  display.setCursor(12, 77);
  display.print("STATUS  : "); display.print(WiFi.status() == WL_CONNECTED ? "ONLINE" : "OFFLINE");
  display.setCursor(12, 94);
  display.print("SSID    : "); display.print(strlen(FOGLABS_WIFI_SSID) ? FOGLABS_WIFI_SSID : "NOT CONFIGURED");
  display.setCursor(12, 111);
  display.print("IP      : "); display.print(WiFi.status() == WL_CONNECTED ? WiFi.localIP().toString() : "—");
  display.setCursor(12, 128);
  display.print("RSSI    : "); display.print(WiFi.status() == WL_CONNECTED ? String(WiFi.RSSI()) + " dBm" : "—");
  display.setCursor(12, 151);
  display.setTextColor(0xFBE0, TFT_BLACK); display.print("NETWORK CONNECTS ONLY TO SAVED WI-FI");
}

void drawLights() {
  drawHeader("STATUS LIGHTS");
  display.setTextSize(1);
  display.setTextColor(TFT_WHITE, TFT_BLACK);
  display.setCursor(12, 82); display.print("APA102 RING : 7 PIXELS");
  display.setCursor(12, 101); display.print("DEMO        : "); display.print(ledDemo ? "ON" : "OFF");
  display.setCursor(12, 120); display.print("BRIGHTNESS  : "); display.print(ledBrightness);
  display.setCursor(12, 151); display.setTextColor(0xFBE0, TFT_BLACK); display.print("PRESS TO TOGGLE · ROTATE TO ADJUST");
}

void drawAbout() {
  drawHeader("SYSTEM INFO");
  display.setTextSize(1);
  display.setTextColor(TFT_WHITE, TFT_BLACK);
  display.setCursor(12, 77); display.print("FIRMWARE : FOGLABS OS "); display.print(FW_VERSION);
  display.setCursor(12, 94); display.print("CHIP     : "); display.print(ESP.getChipModel());
  display.setCursor(12, 111); display.print("CPU      : "); display.print(ESP.getCpuFreqMHz()); display.print(" MHz");
  display.setCursor(12, 128); display.print("FLASH    : "); display.print(ESP.getFlashChipSize() / (1024U * 1024U)); display.print(" MB");
  display.setCursor(12, 151); display.setTextColor(0xFBE0, TFT_BLACK); display.print("SAFE LOCAL DASHBOARD + SIGNED-IN OTA");
}

void drawPage() {
  switch (selectedPage) {
    case 0: drawHome(); break;
    case 1: drawWifi(); break;
    case 2: drawLights(); break;
    default: drawAbout(); break;
  }
}

void handleEncoder() {
  const uint8_t a = digitalRead(ENCODER_A_PIN) ? 1 : 0;
  const uint8_t b = digitalRead(ENCODER_B_PIN) ? 1 : 0;
  const uint8_t current = static_cast<uint8_t>((a << 1) | b);
  const uint8_t index = static_cast<uint8_t>((lastEncoderState << 2) | current);
  encoderAccumulator += QUAD_TABLE[index];
  lastEncoderState = current;
  if (encoderAccumulator >= 4) {
    encoderAccumulator = 0;
    if (selectedPage == 2) {
      ledBrightness = (ledBrightness >= 160) ? 24 : static_cast<uint8_t>(ledBrightness + 16);
      updateLeds();
    } else {
      selectedPage = static_cast<uint8_t>((selectedPage + 1) % 4);
    }
    drawPage();
  } else if (encoderAccumulator <= -4) {
    encoderAccumulator = 0;
    if (selectedPage == 2) {
      ledBrightness = (ledBrightness <= 24) ? 160 : static_cast<uint8_t>(ledBrightness - 16);
      updateLeds();
    } else {
      selectedPage = static_cast<uint8_t>((selectedPage + 3) % 4);
    }
    drawPage();
  }

  const bool pressed = digitalRead(ENCODER_BUTTON_PIN) == LOW;
  if (pressed && !buttonWasDown) {
    if (selectedPage == 2) ledDemo = !ledDemo;
    drawPage();
  }
  buttonWasDown = pressed;
}

void handleStatus() {
  if (!authorized()) { sendUnauthorized(); return; }
  String body = "{";
  body += "\"ok\":true,";
  body += "\"status\":\"online\",";
  body += "\"board\":\"LILYGO T-Embed\",";
  body += "\"chip\":\"" + jsonEscape(String(ESP.getChipModel())) + "\",";
  body += "\"firmware\":\"FogLabs OS " + String(FW_VERSION) + "\",";
  body += "\"display\":\"ST7789V 320x170\",";
  body += "\"ip\":\"" + WiFi.localIP().toString() + "\",";
  body += "\"rssi\":" + String(WiFi.RSSI()) + ",";
  body += "\"uptimeSec\":" + String(millis() / 1000UL) + ",";
  body += "\"freeHeap\":" + String(ESP.getFreeHeap()) + ",";
  body += "\"cpuMHz\":" + String(ESP.getCpuFreqMHz()) + ",";
  body += "\"gpioAllowed\":[]";
  body += "}";
  server.send(200, "application/json", body);
}

void handleGpioDisabled() {
  if (!authorized()) { sendUnauthorized(); return; }
  server.send(403, "application/json", "{\"ok\":false,\"error\":\"FogLabs OS keeps arbitrary GPIO outputs disabled.\"}");
}

void handleRestart() {
  if (!authorized()) { sendUnauthorized(); return; }
  server.send(200, "application/json", "{\"ok\":true,\"message\":\"Restarting\"}");
  delay(300);
  ESP.restart();
}

void handleOtaUpload() {
  HTTPUpload& upload = server.upload();
  if (upload.status == UPLOAD_FILE_START) {
    otaAuthorized = authorized();
    otaStarted = false; otaFinished = false; otaError = ""; otaBytesReceived = 0;
    otaExpectedSha = server.header("X-Firmware-SHA256");
    if (!otaAuthorized) { otaError = "Unauthorized"; return; }
    if (otaExpectedSha.length() != 64) { otaError = "Missing SHA-256 digest"; return; }
    for (size_t i = 0; i < otaExpectedSha.length(); ++i) {
      if (!isxdigit(static_cast<unsigned char>(otaExpectedSha[i]))) { otaError = "Invalid SHA-256 digest"; return; }
    }
    mbedtls_sha256_init(&otaShaContext); otaHashInitialized = true;
    if (mbedtls_sha256_starts_ret(&otaShaContext, 0) != 0) {
      otaError = "SHA-256 initialization failed"; mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false; return;
    }
    if (!Update.begin(UPDATE_SIZE_UNKNOWN)) {
      otaError = Update.errorString(); mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false; return;
    }
    otaStarted = true;
  } else if (upload.status == UPLOAD_FILE_WRITE) {
    if (!otaStarted || otaError.length()) return;
    if (upload.currentSize > MAX_OTA_BYTES - otaBytesReceived) {
      otaError = "Firmware exceeds the configured OTA app slot"; Update.abort(); otaStarted = false;
      if (otaHashInitialized) { mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false; }
      return;
    }
    otaBytesReceived += upload.currentSize;
    if (mbedtls_sha256_update_ret(&otaShaContext, upload.buf, upload.currentSize) != 0) {
      otaError = "SHA-256 update failed"; Update.abort(); otaStarted = false;
      if (otaHashInitialized) { mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false; }
      return;
    }
    if (Update.write(upload.buf, upload.currentSize) != upload.currentSize) {
      otaError = Update.errorString(); Update.abort(); otaStarted = false;
      if (otaHashInitialized) { mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false; }
    }
  } else if (upload.status == UPLOAD_FILE_END) {
    if (!otaStarted || otaError.length()) return;
    uint8_t digest[32]{};
    if (mbedtls_sha256_finish_ret(&otaShaContext, digest) != 0) {
      otaError = "SHA-256 finalization failed"; Update.abort(); otaStarted = false;
      if (otaHashInitialized) { mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false; }
      return;
    }
    mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false;
    char digestHex[65]{};
    for (size_t i = 0; i < sizeof(digest); ++i) snprintf(digestHex + i * 2, 3, "%02x", digest[i]);
    if (!constantTimeEqual(String(digestHex), otaExpectedSha)) { otaError = "Firmware SHA-256 mismatch"; Update.abort(); otaStarted = false; return; }
    if (!Update.end(true)) { otaError = Update.errorString(); otaStarted = false; return; }
    otaStarted = false; otaFinished = true;
  } else if (upload.status == UPLOAD_FILE_ABORTED) {
    if (otaStarted) Update.abort();
    if (otaHashInitialized) { mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false; }
    otaError = "Upload aborted"; otaStarted = false;
  }
}

void handleOtaFinish() {
  if (!otaAuthorized) { sendUnauthorized(); return; }
  if (otaError.length()) {
    server.send(400, "application/json", String("{\"ok\":false,\"error\":\"") + jsonEscape(otaError) + "\"}"); return;
  }
  if (!otaFinished) { server.send(500, "application/json", "{\"ok\":false,\"error\":\"OTA did not finish\"}"); return; }
  server.send(200, "application/json", "{\"ok\":true,\"message\":\"FogLabs OS verified and installed. Restarting.\"}");
  delay(1000); ESP.restart();
}

void startNetworkAgent() {
  if (!strlen(FOGLABS_WIFI_SSID)) return;
  WiFi.mode(WIFI_STA);
  WiFi.begin(FOGLABS_WIFI_SSID, FOGLABS_WIFI_PASSWORD);
  const uint32_t started = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - started < WIFI_TIMEOUT_MS) delay(200);
  if (WiFi.status() != WL_CONNECTED || !tokenConfigured()) return;
  server.collectHeaders(requestHeaders, 2);
  server.on("/api/v1/status", HTTP_GET, handleStatus);
  server.on("/api/v1/gpio", HTTP_POST, handleGpioDisabled);
  server.on("/api/v1/restart", HTTP_POST, handleRestart);
  server.on("/api/v1/ota", HTTP_POST, handleOtaFinish, handleOtaUpload);
  server.onNotFound([]() { server.send(404, "application/json", "{\"ok\":false,\"error\":\"Not found\"}"); });
  server.begin();
  configTime(0, 0, "pool.ntp.org", "time.google.com");
}

void setup() {
  Serial.begin(115200);
  delay(120);
  pinMode(ENCODER_A_PIN, INPUT_PULLUP);
  pinMode(ENCODER_B_PIN, INPUT_PULLUP);
  pinMode(ENCODER_BUTTON_PIN, INPUT_PULLUP);
  lastEncoderState = static_cast<uint8_t>(((digitalRead(ENCODER_A_PIN) ? 1 : 0) << 1) | (digitalRead(ENCODER_B_PIN) ? 1 : 0));

  display.begin(1, 180);
  display.setRotation(1);
  display.fillScreen(TFT_BLACK);
  drawHeader("STARTING SYSTEM");
  display.setTextSize(1); display.setTextColor(TFT_WHITE, TFT_BLACK); display.setCursor(12, 82);
  display.print("FOGLABS OS / SAFE DEVICE CONSOLE");
  display.setCursor(12, 100); display.print("INITIALIZING DISPLAY AND STATUS...");

  FastLED.addLeds<APA102, LED_DATA_PIN, LED_CLOCK_PIN, BGR>(ringLeds, LED_COUNT);
  FastLED.setBrightness(ledBrightness);
  updateLeds();

  startNetworkAgent();
  drawPage();
}

void loop() {
  handleEncoder();
  if (WiFi.status() == WL_CONNECTED) server.handleClient();
  const uint32_t now = millis();
  if (now - lastLedAt > 100) { lastLedAt = now; ++ledPhase; updateLeds(); }
  if (now - lastDrawAt > 1800) { lastDrawAt = now; drawPage(); }
  delay(3);
}
