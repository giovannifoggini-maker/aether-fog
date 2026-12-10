#include <Arduino.h>
#include <cctype>
#include <cstdio>
#include <cstring>
#include <WiFi.h>
#include <WebServer.h>
#include <Update.h>
#include <mbedtls/sha256.h>
#include "secrets.h"

#ifndef AETHER_WIFI_SSID
#error "Define AETHER_WIFI_SSID in include/secrets.h"
#endif
#ifndef AETHER_WIFI_PASSWORD
#error "Define AETHER_WIFI_PASSWORD in include/secrets.h"
#endif
#ifndef AETHER_AUTH_TOKEN
#error "Define AETHER_AUTH_TOKEN in include/secrets.h"
#endif

static constexpr char FIRMWARE_VERSION[] = "1.0.0";
static constexpr uint32_t WIFI_TIMEOUT_MS = 25000;
static constexpr size_t MAX_TOKEN_LENGTH = 128;
static constexpr size_t SHA256_HEX_LENGTH = 64;
static constexpr size_t MAX_OTA_IMAGE_BYTES = 3 * 1024 * 1024; // matches ota_0/ota_1 partition size

WebServer server(80);
const char* headerKeys[] = {"Authorization", "X-Firmware-SHA256"};

bool otaAuthorized = false;
bool otaStarted = false;
bool otaFinished = false;
bool otaHashInitialized = false;
size_t otaBytesReceived = 0;
String otaError;
String otaExpectedSha;
mbedtls_sha256_context otaShaContext;

bool constantTimeEqual(const String& left, const String& right) {
  if (left.length() != right.length()) return false;
  uint8_t difference = 0;
  for (size_t i = 0; i < left.length(); ++i) {
    difference |= static_cast<uint8_t>(left[i]) ^ static_cast<uint8_t>(right[i]);
  }
  return difference == 0;
}

bool authorized() {
  const String expected = String("Bearer ") + AETHER_AUTH_TOKEN;
  const String supplied = server.header("Authorization");
  return strlen(AETHER_AUTH_TOKEN) >= 32 && strlen(AETHER_AUTH_TOKEN) <= MAX_TOKEN_LENGTH
      && strncmp(AETHER_AUTH_TOKEN, "SOSTITUISCI_", 12) != 0
      && constantTimeEqual(supplied, expected);
}

void sendUnauthorized() {
  server.send(401, "application/json", "{\"ok\":false,\"error\":\"Unauthorized\"}");
}

// Pin output is deny-by-default. Check the exact board schematic first, then
// replace 0xFF with only the GPIOs that are physically safe for your own project.
// T-Embed onboard peripherals occupy several pins: do not copy generic examples.
static constexpr uint8_t AETHER_ALLOWED_OUTPUT_PINS[] = {0xFF};

bool gpioAllowed(uint8_t pin) {
  for (const uint8_t allowed : AETHER_ALLOWED_OUTPUT_PINS) {
    if (allowed != 0xFF && allowed == pin) return true;
  }
  return false;
}

String gpioAllowlistJson() {
  String result = "[";
  bool first = true;
  for (const uint8_t allowed : AETHER_ALLOWED_OUTPUT_PINS) {
    if (allowed == 0xFF) continue;
    if (!first) result += ",";
    result += String(allowed);
    first = false;
  }
  result += "]";
  return result;
}

String jsonEscape(const String& value) {
  String out;
  out.reserve(value.length() + 8);
  for (size_t i = 0; i < value.length(); ++i) {
    const char c = value[i];
    if (c == '"' || c == '\\') out += '\\';
    if (c >= 0x20) out += c;
  }
  return out;
}

void handleStatus() {
  if (!authorized()) { sendUnauthorized(); return; }
  const String ip = WiFi.localIP().toString();
  String body = "{";
  body += "\"ok\":true,";
  body += "\"status\":\"online\",";
  body += "\"board\":\"ESP32-S3\",";
  body += "\"chip\":\"" + jsonEscape(String(ESP.getChipModel())) + "\",";
  body += "\"firmware\":\"" + String(FIRMWARE_VERSION) + "\",";
  body += "\"ip\":\"" + ip + "\",";
  body += "\"rssi\":" + String(WiFi.RSSI()) + ",";
  body += "\"uptimeSec\":" + String(millis() / 1000UL) + ",";
  body += "\"freeHeap\":" + String(ESP.getFreeHeap()) + ",";
  body += "\"cpuMHz\":" + String(ESP.getCpuFreqMHz()) + ",";
  body += "\"gpioAllowed\":" + gpioAllowlistJson();
  body += "}";
  server.send(200, "application/json", body);
}

void handleGpio() {
  if (!authorized()) { sendUnauthorized(); return; }
  if (!server.hasArg("pin") || !server.hasArg("value")) {
    server.send(400, "application/json", "{\"ok\":false,\"error\":\"Missing pin/value\"}");
    return;
  }
  const long pinValue = server.arg("pin").toInt();
  const long stateValue = server.arg("value").toInt();
  if (pinValue < 0 || pinValue > 48 || (stateValue != 0 && stateValue != 1)) {
    server.send(400, "application/json", "{\"ok\":false,\"error\":\"Invalid GPIO parameters\"}");
    return;
  }
  const auto pin = static_cast<uint8_t>(pinValue);
  if (!gpioAllowed(pin)) {
    server.send(403, "application/json", "{\"ok\":false,\"error\":\"GPIO is not enabled in the firmware allowlist\"}");
    return;
  }
  pinMode(pin, OUTPUT);
  digitalWrite(pin, stateValue == 1 ? HIGH : LOW);
  String body = "{\"ok\":true,\"pin\":" + String(pin) + ",\"value\":\"";
  body += stateValue == 1 ? "HIGH" : "LOW";
  body += "\"}";
  server.send(200, "application/json", body);
}

void handleOtaUpload() {
  HTTPUpload& upload = server.upload();
  if (upload.status == UPLOAD_FILE_START) {
    otaAuthorized = authorized();
    otaStarted = false;
    otaFinished = false;
    otaError = "";
    otaBytesReceived = 0;
    otaExpectedSha = server.header("X-Firmware-SHA256");
    if (!otaAuthorized) { otaError = "Unauthorized"; return; }
    if (otaExpectedSha.length() != SHA256_HEX_LENGTH) { otaError = "Missing SHA-256 digest"; return; }
    for (size_t i = 0; i < otaExpectedSha.length(); ++i) {
      if (!isxdigit(static_cast<unsigned char>(otaExpectedSha[i]))) { otaError = "Invalid SHA-256 digest"; return; }
    }
    mbedtls_sha256_init(&otaShaContext);
    otaHashInitialized = true;
    if (mbedtls_sha256_starts_ret(&otaShaContext, 0) != 0) {
      otaError = "SHA-256 initialization failed";
      mbedtls_sha256_free(&otaShaContext);
      otaHashInitialized = false;
      return;
    }
    if (!Update.begin(UPDATE_SIZE_UNKNOWN)) {
      otaError = Update.errorString();
      mbedtls_sha256_free(&otaShaContext);
      otaHashInitialized = false;
      return;
    }
    otaStarted = true;
  } else if (upload.status == UPLOAD_FILE_WRITE) {
    if (!otaStarted || otaError.length() > 0) return;
    if (upload.currentSize > MAX_OTA_IMAGE_BYTES - otaBytesReceived) {
      otaError = "Firmware exceeds the configured OTA app slot size";
      Update.abort();
      otaStarted = false;
      if (otaHashInitialized) { mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false; }
      return;
    }
    otaBytesReceived += upload.currentSize;
    if (mbedtls_sha256_update_ret(&otaShaContext, upload.buf, upload.currentSize) != 0) {
      otaError = "SHA-256 update failed";
      Update.abort();
      otaStarted = false;
      if (otaHashInitialized) { mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false; }
      return;
    }
    const size_t written = Update.write(upload.buf, upload.currentSize);
    if (written != upload.currentSize) {
      otaError = Update.errorString();
      Update.abort();
      otaStarted = false;
      if (otaHashInitialized) { mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false; }
    }
  } else if (upload.status == UPLOAD_FILE_END) {
    if (!otaStarted || otaError.length() > 0) return;
    uint8_t digest[32]{};
    if (mbedtls_sha256_finish_ret(&otaShaContext, digest) != 0) {
      otaError = "SHA-256 finalization failed";
      Update.abort();
      otaStarted = false;
      if (otaHashInitialized) { mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false; }
      return;
    }
    mbedtls_sha256_free(&otaShaContext);
    otaHashInitialized = false;
    char digestHex[65]{};
    for (size_t i = 0; i < sizeof(digest); ++i) snprintf(digestHex + (i * 2), 3, "%02x", digest[i]);
    if (!constantTimeEqual(String(digestHex), otaExpectedSha)) {
      otaError = "Firmware SHA-256 mismatch";
      Update.abort();
      otaStarted = false;
      return;
    }
    if (!Update.end(true)) {
      otaError = Update.errorString();
      otaStarted = false;
      return;
    }
    otaStarted = false;
    otaFinished = true;
  } else if (upload.status == UPLOAD_FILE_ABORTED) {
    if (otaStarted) Update.abort();
    if (otaHashInitialized) { mbedtls_sha256_free(&otaShaContext); otaHashInitialized = false; }
    otaError = "Upload aborted";
    otaStarted = false;
  }
}

void handleOtaFinish() {
  if (!otaAuthorized) { sendUnauthorized(); return; }
  if (otaError.length() > 0) {
    String message = "{\"ok\":false,\"error\":\"" + jsonEscape(otaError) + "\"}";
    server.send(400, "application/json", message);
    return;
  }
  if (!otaFinished) {
    server.send(500, "application/json", "{\"ok\":false,\"error\":\"OTA did not finish\"}");
    return;
  }
  server.send(200, "application/json", "{\"ok\":true,\"message\":\"Firmware verified and installed. Restarting.\"}");
  delay(1200);
  ESP.restart();
}

void handleRestart() {
  if (!authorized()) { sendUnauthorized(); return; }
  server.send(200, "application/json", "{\"ok\":true,\"message\":\"Restarting\"}");
  delay(400);
  ESP.restart();
}

void setup() {
  Serial.begin(115200);
  delay(150);
  if (strlen(AETHER_AUTH_TOKEN) < 32 || strncmp(AETHER_AUTH_TOKEN, "SOSTITUISCI_", 12) == 0) {
    Serial.println("AETHER agent refused to start: set a private random token in secrets.h.");
    return;
  }
  WiFi.mode(WIFI_STA);
  WiFi.begin(AETHER_WIFI_SSID, AETHER_WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  const uint32_t start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < WIFI_TIMEOUT_MS) {
    delay(250);
    Serial.print('.');
  }
  Serial.println();
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Wi-Fi unavailable. Recheck secrets.h and network, then reset the board.");
    return;
  }
  server.collectHeaders(headerKeys, 2);
  server.on("/api/v1/status", HTTP_GET, handleStatus);
  server.on("/api/v1/gpio", HTTP_POST, handleGpio);
  server.on("/api/v1/restart", HTTP_POST, handleRestart);
  server.on("/api/v1/ota", HTTP_POST, handleOtaFinish, handleOtaUpload);
  server.onNotFound([]() { server.send(404, "application/json", "{\"ok\":false,\"error\":\"Not found\"}"); });
  server.begin();
  Serial.print("AETHER ESP32-S3 agent online at http://");
  Serial.println(WiFi.localIP());
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    WiFi.reconnect();
    delay(50);
  }
  if (WiFi.status() == WL_CONNECTED) server.handleClient();
  delay(2);
}
