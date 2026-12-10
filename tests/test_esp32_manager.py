import hashlib
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import server


class ESP32ManagerTests(unittest.TestCase):
    def test_validate_lan_and_vpn_ipv4_only(self):
        for host in ("192.168.1.40", "10.20.30.40", "172.20.1.2", "100.64.5.6"):
            with self.subTest(host=host):
                self.assertEqual(server._esp32_validate_host(host), host)
        for host in ("8.8.8.8", "127.0.0.1", "169.254.1.1", "224.0.0.1", "2001:4860:4860::8888", "esp32.local", "https://192.168.1.2"):
            with self.subTest(host=host), self.assertRaises(ValueError):
                server._esp32_validate_host(host)

    def test_firmware_archive_and_path_validation(self):
        with tempfile.TemporaryDirectory() as folder:
            with patch.object(server, "ESP32_FIRMWARE_DIR", Path(folder)):
                blob = b"AETHER-FIRMWARE" * 400
                result = server._esp32_archive_firmware("device-v1.bin", blob)
                self.assertTrue(result["ok"])
                self.assertEqual(result["sha256"], hashlib.sha256(blob).hexdigest())
                self.assertEqual(server._esp32_firmware_list()["firmwares"][0]["name"], "device-v1.bin")
                with self.assertRaises(ValueError):
                    server._esp32_firmware_path("../outside.bin")
                with self.assertRaises(ValueError):
                    server._esp32_firmware_path("bad name.bin")

    def test_profile_token_is_stored_separately_and_public_list_hides_it(self):
        def fake_dpapi(data, protect, entropy=b""):
            import base64
            return b"TEST:" + base64.b64encode(data) if protect else base64.b64decode(data.removeprefix(b"TEST:"))
        with tempfile.TemporaryDirectory() as folder:
            base = Path(folder)
            with patch.object(server, "APP_DATA_DIR", base), \
                 patch.object(server, "ESP32_DEVICE_FILE", base / "devices.json"), \
                 patch.object(server, "ESP32_DEVICE_SECRET_FILE", base / "secrets.dpapi"), \
                 patch.object(server, "_dpapi_transform", side_effect=fake_dpapi):
                token = "0123456789abcdef0123456789abcdef"
                saved = server._esp32_save_device({"name":"Scheda test", "host":"192.168.1.40", "token":token})
                device_id = saved["device"]["id"]
                self.assertNotIn(token.encode(), (base / "secrets.dpapi").read_bytes())
                public = server._esp32_public_devices()["devices"][0]
                self.assertTrue(public["hasToken"])
                self.assertNotIn("token", public)
                device, recovered = server._esp32_get_device_credentials(device_id)
                self.assertEqual(recovered, token)
                self.assertEqual(device["host"], "192.168.1.40")
                server._esp32_delete_device(device_id)
                self.assertEqual(server._esp32_public_devices()["devices"], [])

    def test_gpio_requires_confirmation_and_reports_agent_result(self):
        device = {"id":"unit", "name":"Test", "host":"192.168.1.40"}
        with self.assertRaises(ValueError):
            server._esp32_gpio({"id":"unit", "pin":4, "state":"HIGH", "confirmed":False})
        with patch.object(server, "_esp32_get_device_credentials", return_value=(device, "x"*32)), \
             patch.object(server, "_esp32_http", return_value={"ok":True, "pin":4, "value":"HIGH"}) as request:
            result = server._esp32_gpio({"id":"unit", "pin":4, "state":"HIGH", "confirmed":True})
            self.assertTrue(result["ok"])
            self.assertIn("/api/v1/gpio?pin=4&value=1", request.call_args.args[2])
        with self.assertRaises(ValueError):
            server._esp32_gpio({"id":"unit", "pin":49, "state":"HIGH", "confirmed":True})

    def test_ota_uses_multipart_for_arduino_webserver_upload_callback(self):
        device = {"id":"unit", "name":"Test", "host":"192.168.1.40"}
        with tempfile.TemporaryDirectory() as folder:
            with patch.object(server, "ESP32_FIRMWARE_DIR", Path(folder)):
                server._esp32_archive_firmware("app.bin", b"Z" * 8192)
                with patch.object(server, "_esp32_get_device_credentials", return_value=(device, "x"*32)), \
                     patch.object(server.secrets, "token_hex", return_value="a1b2c3d4"), \
                     patch.object(server, "_esp32_http", return_value={"ok":True}) as request:
                    result = server._esp32_flash_ota({"id":"unit", "firmware":"app.bin", "confirmed":True})
                    body = request.call_args.kwargs["body"]
                    headers = request.call_args.kwargs["extra_headers"]
                    self.assertTrue(body.startswith(b"--AETHER-OTA-a1b2c3d4\r\n"))
                    self.assertIn(b"Z" * 8192, body)
                    self.assertTrue(headers["Content-Type"].startswith("multipart/form-data; boundary="))
                    self.assertTrue(result["ok"])


    def test_esp32_get_routes_return_json(self):
        import threading
        import urllib.request
        httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        worker = threading.Thread(target=httpd.serve_forever, daemon=True)
        worker.start()
        base = f"http://127.0.0.1:{httpd.server_port}"
        try:
            with patch.object(server, "_esp32_public_devices", return_value={"ok":True,"devices":[]}), \
                 patch.object(server, "_esp32_firmware_list", return_value={"ok":True,"firmwares":[]}):
                for route, expected_key in (("/api/esp32/devices", "devices"), ("/api/esp32/firmwares", "firmwares")):
                    with urllib.request.urlopen(base + route, timeout=3) as response:
                        payload = json.loads(response.read().decode("utf-8"))
                    self.assertTrue(payload["ok"])
                    self.assertIn(expected_key, payload)
            with patch.object(server, "_esp32_status", return_value={"ok":True,"status":{"status":"online"}}):
                with urllib.request.urlopen(base + "/api/esp32/status?id=test", timeout=3) as response:
                    payload = json.loads(response.read().decode("utf-8"))
                self.assertEqual(payload["status"]["status"], "online")
        finally:
            httpd.shutdown(); httpd.server_close(); worker.join(timeout=2)


if __name__ == "__main__":
    unittest.main()
