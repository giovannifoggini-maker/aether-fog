import unittest
from unittest.mock import patch
import server as app

UUID = "9617a958-0601-11e8-ae97-52543be04c81"

class RadioApiTests(unittest.TestCase):
    @patch.object(app, "_radio_browser_json")
    def test_search_filters_bad_streams_and_invalid_uuids(self, api):
        api.return_value = [
            {"stationuuid": UUID, "name": "Radio Test", "url_resolved": "https://stream.example/radio.mp3", "country": "Italy", "codec": "MP3", "bitrate": 128, "lastcheckok": True},
            {"stationuuid": UUID, "name": "Bad Scheme", "url_resolved": "javascript:alert(1)", "lastcheckok": True},
            {"stationuuid": "bad", "name": "Bad UUID", "url_resolved": "https://stream.example/bad", "lastcheckok": True},
        ]
        result = app.search_radio_stations("Test", "IT")
        self.assertEqual(result["count"], 1)
        self.assertEqual(result["stations"][0]["name"], "Radio Test")
        api.assert_called_once()

    @patch.object(app, "_radio_browser_json")
    def test_click_returns_safe_http_stream(self, api):
        api.return_value = {"ok": "true", "name": "Radio Test", "url": "https://stream.example/live"}
        result = app.radio_station_stream(UUID)
        self.assertEqual(result["url"], "https://stream.example/live")

    def test_click_rejects_bad_uuid(self):
        with self.assertRaises(ValueError):
            app.radio_station_stream("../../invalid")

    @patch.object(app, "_radio_browser_json")
    def test_click_rejects_unsafe_stream(self, api):
        api.return_value = {"ok": True, "name": "Bad", "url": "file:///etc/passwd"}
        with self.assertRaises(ValueError):
            app.radio_station_stream(UUID)

if __name__ == "__main__":
    unittest.main()
