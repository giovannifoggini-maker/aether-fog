#define LILYGO_LGFX_USE_T_EMBED
#include <Arduino.h>
#include <WiFi.h>
#include <Preferences.h>
#include <WebServer.h>
#include <Update.h>
#include <FastLED.h>
#include <LilyGo_LovyanGFX.h>
#include <mbedtls/sha256.h>
#include <esp_system.h>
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
static constexpr char FW_VERSION[] = "1.1.0";
static constexpr uint32_t WIFI_TIMEOUT_MS = 14000;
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
Preferences prefs;
String deviceAuthToken;
String activeSsid;
String setupApSsid;
String setupApPassword;
bool provisioningMode = false;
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
bool buttonRawState = false;
uint32_t buttonDebounceAt = 0;
uint32_t buttonPressedAt = 0;
bool longPressHandled = false;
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
  return deviceAuthToken.length() >= 32 && deviceAuthToken.length() <= 128 && !deviceAuthToken.startsWith("SOSTITUISCI_");
}

bool constantTimeEqual(const String& a, const String& b) {
  if (a.length() != b.length()) return false;
  uint8_t diff = 0;
  for (size_t i = 0; i < a.length(); ++i) diff |= static_cast<uint8_t>(a[i]) ^ static_cast<uint8_t>(b[i]);
  return diff == 0;
}

bool authorized() {
  if (!tokenConfigured()) return false;
  return constantTimeEqual(server.header("Authorization"), String("Bearer ") + deviceAuthToken);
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
  display.print("JARVIS MINI");
  display.setTextSize(1);
  display.setTextColor(TFT_WHITE, 0x2104);
  display.setCursor(222, 10);
  display.print("FOGLABS");
  display.drawFastHLine(8, 31, 304, 0xA3A3);
  display.setTextColor(0xFBE0, TFT_BLACK);
  display.setTextSize(2);
  display.setCursor(10, 40);
  display.print(title);
}

void drawHome() {
  drawHeader("JARVIS MINI");
  display.setTextSize(1);
  display.setTextColor(TFT_WHITE, TFT_BLACK);
  display.setCursor(12, 72);
  display.print("DEVICE  : T-EMBED BASE / ESP32-S3");
  display.setCursor(12, 88);
  display.print("DISPLAY : ST7789V  320 x 170");
  display.setCursor(12, 104);
  display.print("WIFI    : ");
  display.print(WiFi.status() == WL_CONNECTED ? "CONNECTED" : (provisioningMode ? "SETUP PORTAL ACTIVE" : "OFFLINE"));
  display.setCursor(12, 120);
  display.print("HEAP    : "); display.print(ESP.getFreeHeap() / 1024); display.print(" KB");
  display.setCursor(12, 144);
  display.setTextColor(0xFBE0, TFT_BLACK);
  display.print("ROTATE: PAGES   PRESS: OPEN NETWORK");
}

void drawWifi() {
  drawHeader("NETWORK / SETUP");
  display.setTextSize(1);
  display.setTextColor(TFT_WHITE, TFT_BLACK);
  if (provisioningMode) {
    display.setCursor(12, 72); display.print("1. CONNECT TO WIFI AP:");
    display.setCursor(12, 88); display.print(setupApSsid);
    display.setCursor(12, 104); display.print("PASSWORD: "); display.print(setupApPassword);
    display.setCursor(12, 122); display.print("2. OPEN: HTTP://192.168.4.1");
    display.setCursor(12, 144); display.setTextColor(0xFBE0, TFT_BLACK); display.print("SAVE YOUR HOME WI-FI IN THE PAGE");
  } else {
    display.setCursor(12, 77); display.print("STATUS  : "); display.print(WiFi.status() == WL_CONNECTED ? "ONLINE" : "OFFLINE");
    display.setCursor(12, 94); display.print("SSID    : "); display.print(activeSsid.length() ? activeSsid : "NOT CONFIGURED");
    display.setCursor(12, 111); display.print("IP      : "); display.print(WiFi.status() == WL_CONNECTED ? WiFi.localIP().toString() : "—");
    display.setCursor(12, 128); display.print("RSSI    : "); display.print(WiFi.status() == WL_CONNECTED ? String(WiFi.RSSI()) + " dBm" : "—");
    display.setCursor(12, 151); display.setTextColor(0xFBE0, TFT_BLACK); display.print("PRESS: RETURN HOME / HOLD: WIFI RESET");
  }
}

void drawLights() {
  drawHeader("STATUS LIGHTS");
  display.setTextSize(1);
  display.setTextColor(TFT_WHITE, TFT_BLACK);
  display.setCursor(12, 82); display.print("APA102 RING : 7 PIXELS");
  display.setCursor(12, 101); display.print("DEMO        : "); display.print(ledDemo ? "ON" : "OFF");
  display.setCursor(12, 120); display.print("BRIGHTNESS  : "); display.print(ledBrightness);
  display.setCursor(12, 151); display.setTextColor(0xFBE0, TFT_BLACK); display.print("PRESS: TOGGLE · HOLD: HOME");
}

void drawAbout() {
  drawHeader("SYSTEM INFO");
  display.setTextSize(1);
  display.setTextColor(TFT_WHITE, TFT_BLACK);
  display.setCursor(12, 77); display.print("FIRMWARE : JARVIS MINI "); display.print(FW_VERSION);
  display.setCursor(12, 94); display.print("CHIP     : "); display.print(ESP.getChipModel());
  display.setCursor(12, 111); display.print("CPU      : "); display.print(ESP.getCpuFreqMHz()); display.print(" MHz");
  display.setCursor(12, 128); display.print("FLASH    : "); display.print(ESP.getFlashChipSize() / (1024U * 1024U)); display.print(" MB");
  display.setCursor(12, 151); display.setTextColor(0xFBE0, TFT_BLACK); display.print("PRESS TO RETURN HOME");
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

  const uint32_t now = millis();
  const bool rawPressed = digitalRead(ENCODER_BUTTON_PIN) == LOW;
  if (rawPressed != buttonRawState) {
    buttonRawState = rawPressed;
    buttonDebounceAt = now;
  }
  if ((now - buttonDebounceAt) >= 35 && buttonRawState != buttonWasDown) {
    buttonWasDown = buttonRawState;
    if (buttonWasDown) {
      buttonPressedAt = now;
      longPressHandled = false;
    } else {
      if (!longPressHandled) {
        if (selectedPage == 0) selectedPage = 1;
        else if (selectedPage == 1 || selectedPage == 3) selectedPage = 0;
        else if (selectedPage == 2) ledDemo = !ledDemo;
        updateLeds();
        drawPage();
      }
    }
  }
  if (buttonWasDown && !longPressHandled && (now - buttonPressedAt) >= 2200 && (selectedPage == 1 || selectedPage == 2)) {
    longPressHandled = true;
    if (selectedPage == 2) {
      selectedPage = 0;
      drawPage();
    } else {
      prefs.begin("jarvismini", false);
      prefs.remove("ssid");
      prefs.remove("pass");
      prefs.remove("token");
      prefs.end();
      display.fillScreen(TFT_BLACK);
      display.setTextColor(0xFBE0, TFT_BLACK);
      display.setTextSize(2);
      display.setCursor(12, 72);
      display.print("WIFI RESET");
      display.setTextSize(1);
      display.setCursor(12, 102);
      display.print("STARTING SETUP PORTAL...");
      delay(500);
      ESP.restart();
    }
  }
}

void handleStatus() {
  if (!authorized()) { sendUnauthorized(); return; }
  String body = "{";
  body += "\"ok\":true,";
  body += "\"status\":\"online\",";
  body += "\"board\":\"LILYGO T-Embed\",";
  body += "\"chip\":\"" + jsonEscape(String(ESP.getChipModel())) + "\",";
  body += "\"firmware\":\"JARVIS MINI " + String(FW_VERSION) + "\",";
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

String randomHexToken(size_t bytes) {
  static const char* hex = "0123456789abcdef";
  String out; out.reserve(bytes * 2);
  for (size_t i = 0; i < bytes; ++i) {
    const uint8_t value = static_cast<uint8_t>(esp_random());
    out += hex[value >> 4]; out += hex[value & 0x0F];
  }
  return out;
}

String htmlEscape(const String& input) {
  String out; out.reserve(input.length() + 8);
  for (size_t i = 0; i < input.length(); ++i) {
    const char c = input[i];
    if (c == '&') out += "&amp;";
    else if (c == '<') out += "&lt;";
    else if (c == '>') out += "&gt;";
    else if (c == '\"') out += "&quot;";
    else if (c == '\'') out += "&#39;";
    else out += c;
  }
  return out;
}

void handleProvisionPage() {
  if (!provisioningMode) { server.send(404, "text/plain", "Setup portal non attivo."); return; }
  if (deviceAuthToken.length() != 64) deviceAuthToken = randomHexToken(32);
  String page = R"HTML(<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>JARVIS MINI Setup</title><style>body{margin:0;background:#090b10;color:#f6d7a1;font:16px Segoe UI,Arial;padding:24px}main{max-width:520px;margin:auto;background:#15120d;border:1px solid #8e632c;border-radius:14px;padding:22px}h1{font-size:22px}p{color:#c4aa83;line-height:1.55}label{display:block;margin:16px 0 6px;font-size:12px;letter-spacing:.1em}input{width:100%;box-sizing:border-box;padding:12px;background:#070809;border:1px solid #73532d;border-radius:7px;color:#fff;font-size:16px}button{margin-top:16px;padding:13px 18px;background:#c98732;border:0;border-radius:7px;color:#160f06;font-weight:700;cursor:pointer}.token{font-family:monospace;font-size:12px;overflow-wrap:anywhere}.note{font-size:12px}</style><main><h1>AETHER / JARVIS MINI</h1><p>Configurazione iniziale del tuo LILYGO T-Embed base. Inserisci il Wi-Fi domestico. Il token dispositivo è generato localmente dalla scheda e verrà salvato nella NVS.</p><form id="wifiForm" method="POST" action="/save"><label>RETE WI-FI (SSID)</label><input name="ssid" maxlength="32" required autocomplete="off"><label>PASSWORD WI-FI</label><input name="password" type="password" maxlength="63" autocomplete="new-password"><label>TOKEN DISPOSITIVO (COPIALO NEL PANNELLO JARVIS)</label><input class="token" id="token" name="token" readonly></form><button type="button" onclick="(async()=>{const el=document.querySelector('#token');try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(el.value);alert('Token copiato')}else{el.focus();el.select();const ok=document.execCommand('copy');alert(ok?'Token copiato':'Seleziona e copia manualmente il token')}}catch{el.focus();el.select();alert('Seleziona e copia manualmente il token')}})()">COPIA TOKEN</button><button type="submit" form="wifiForm">SALVA E RIAVVIA</button><p class="note">Il token autorizza la gestione locale della scheda. Non pubblicarlo e non inviarlo in chat.</p></main></html>)HTML";
  page.replace("<input class=\"token\" id=\"token\" name=\"token\" readonly>", "<input class=\"token\" id=\"token\" name=\"token\" readonly value=\"" + htmlEscape(deviceAuthToken) + "\">");
  server.send(200, "text/html; charset=utf-8", page);
}

void handleProvisionSave() {
  if (!provisioningMode) { server.send(404, "text/plain", "Setup portal non attivo."); return; }
  String ssid = server.arg("ssid");
  String password = server.arg("password");
  String token = server.arg("token");
  ssid.trim();
  bool tokenHexValid = token.length() == 64;
  for (size_t i = 0; i < token.length() && tokenHexValid; ++i) {
    const char c = token[i];
    tokenHexValid = (c >= '0' && c <= '9') || (c >= 'a' && c <= 'f') || (c >= 'A' && c <= 'F');
  }
  if (!ssid.length() || ssid.length() > 32 || password.length() > 63 || !tokenHexValid) {
    server.send(400, "text/plain; charset=utf-8", "SSID, password o token non validi. Torna alla pagina di setup e riprova."); return;
  }
  prefs.begin("jarvismini", false);
  prefs.putString("ssid", ssid);
  prefs.putString("pass", password);
  prefs.putString("token", token);
  prefs.end();
  server.send(200, "text/html; charset=utf-8", "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><body style='background:#090b10;color:#f6d7a1;font:18px Segoe UI;padding:30px'><h2>JARVIS MINI CONFIGURATO</h2><p>Wi-Fi salvato. La scheda si riavvia e si collegherà alla rete indicata. Conserva il token che hai copiato per inserirlo nel pannello ESP32 di AETHER.</p></body>");
  delay(1200); ESP.restart();
}

void startProvisioningPortal() {
  provisioningMode = true;
  WiFi.mode(WIFI_AP);
  const uint32_t chip = static_cast<uint32_t>(ESP.getEfuseMac());
  char suffix[5]; snprintf(suffix, sizeof(suffix), "%04X", static_cast<unsigned>(chip & 0xFFFF));
  setupApSsid = String("JARVIS-MINI-") + suffix;
  setupApPassword = randomHexToken(5);
  setupApPassword.toUpperCase();
  if (!WiFi.softAP(setupApSsid.c_str(), setupApPassword.c_str())) {
    setupApSsid = "AP START FAILED";
    setupApPassword = "RETRY POWER";
  }
  if (deviceAuthToken.length() != 64) deviceAuthToken = randomHexToken(32);
  server.on("/", HTTP_GET, handleProvisionPage);
  server.on("/save", HTTP_POST, handleProvisionSave);
  server.onNotFound([]() { server.sendHeader("Location", "http://192.168.4.1/"); server.send(302, "text/plain", "Setup portal"); });
  server.begin();
}

void startNetworkAgent() {
  prefs.begin("jarvismini", true);
  activeSsid = prefs.getString("ssid", FOGLABS_WIFI_SSID);
  String password = prefs.getString("pass", FOGLABS_WIFI_PASSWORD);
  deviceAuthToken = prefs.getString("token", FOGLABS_AUTH_TOKEN);
  prefs.end();
  if (!activeSsid.length()) { startProvisioningPortal(); return; }
  WiFi.mode(WIFI_STA);
  WiFi.begin(activeSsid.c_str(), password.c_str());
  const uint32_t started = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - started < WIFI_TIMEOUT_MS) delay(200);
  if (WiFi.status() != WL_CONNECTED || !tokenConfigured()) { startProvisioningPortal(); return; }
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
  if (WiFi.status() == WL_CONNECTED || provisioningMode) server.handleClient();
  const uint32_t now = millis();
  if (now - lastLedAt > 100) { lastLedAt = now; ++ledPhase; updateLeds(); }
  if (now - lastDrawAt > 1800) { lastDrawAt = now; drawPage(); }
  delay(3);
}
