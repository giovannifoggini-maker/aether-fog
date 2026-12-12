import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / 'public/index.html').read_text(encoding='utf-8')

class WakeInterrupt5185Tests(unittest.TestCase):
    def test_speech_recognition_can_monitor_while_speaking(self):
        self.assertIn("function canListenForSpeechInterrupt()", HTML)
        self.assertIn("pausedForReply&&currentState==='SPEAKING'", HTML)
        self.assertIn("if(canListenForSpeechInterrupt())", HTML)

    def test_interim_wake_word_interrupts_tts_and_enters_capture(self):
        self.assertIn("beginSpeechWakeInterrupt(text,true)", HTML)
        self.assertIn("Risposta interrotta. Ti ascolto", HTML)
        self.assertIn("wakeInterruptEchoPending", HTML)

    def test_final_wake_word_interrupts_tts_even_without_interim_event(self):
        self.assertIn("beginSpeechWakeInterrupt(text,false)", HTML)

    def test_interrupt_stops_all_tts_backends(self):
        stop = HTML[HTML.index('function stopNativeTts()'):HTML.index('async function speakBrowser') ]
        self.assertIn('window.speechSynthesis.cancel()', stop)
        self.assertIn('activeGeminiVoiceSource.stop(0)', stop)
        self.assertIn("fetch('/api/tts/stop'", stop)

    def test_assistant_voice_echo_is_filtered(self):
        self.assertIn('spoken.includes(heard)', HTML)

    def test_auto_send_still_uses_one_second_silence(self):
        self.assertIn('const VOICE_END_SILENCE_MS = 1000;', HTML)

if __name__ == '__main__':
    unittest.main()
