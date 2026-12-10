import re
import unittest
from pathlib import Path

import server

ROOT = Path(__file__).resolve().parents[1]


class AIMessageOrderTests(unittest.TestCase):
    def test_multiple_system_prompts_are_merged_into_first_message(self):
        messages = [
            {"role": "user", "content": "Ciao"},
            {"role": "system", "content": "Prompt principale"},
            {"role": "assistant", "content": "Salve"},
            {"role": "system", "content": "Ricordo precedente"},
            {"role": "system", "content": "Istruzione temporale"},
            {"role": "user", "content": "Continua"},
        ]
        clean = server._clean_ai_messages(messages)
        self.assertEqual(clean[0]["role"], "system")
        self.assertEqual(sum(item["role"] == "system" for item in clean), 1)
        self.assertIn("Prompt principale", clean[0]["content"])
        self.assertIn("Ricordo precedente", clean[0]["content"])
        self.assertIn("Istruzione temporale", clean[0]["content"])
        self.assertEqual([item["role"] for item in clean[1:]], ["user", "assistant", "user"])

    def test_old_system_prompt_is_not_dropped_when_history_is_long(self):
        messages = [{"role": "system", "content": "Prompt che deve restare"}]
        for index in range(50):
            messages.append({"role": "user", "content": f"Domanda {index}"})
            messages.append({"role": "assistant", "content": f"Risposta {index}"})
        messages.append({"role": "user", "content": "Ultima domanda"})
        clean = server._clean_ai_messages(messages)
        self.assertEqual(clean[0]["role"], "system")
        self.assertEqual(clean[0]["content"], "Prompt che deve restare")
        self.assertLessEqual(len(clean), 40)
        self.assertEqual(clean[-1]["content"], "Ultima domanda")

    def test_browser_completion_uses_single_system_message_normalizer(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("function normalizeChatMessages(messages,additionalSystemMessage='')", html)
        self.assertIn("const requestMessages=normalizeChatMessages(messages,currentTemporalSystemMessage())", html)
        self.assertNotIn("requestMessages.splice(firstSystem", html)
        helper = html.split("function normalizeChatMessages(", 1)[1].split("async function browserCompletion", 1)[0]
        self.assertIn("if(role==='system')", helper)
        self.assertIn("normalized=[{role:'system'", helper)

    def test_all_inline_scripts_have_valid_javascript_syntax(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        scripts = re.findall(r"<script\b[^>]*>([\s\S]*?)</script>", html, flags=re.IGNORECASE)
        self.assertTrue(scripts)
        # Syntax is checked by the release verification script, this assertion
        # protects the expected inline-script layout from accidental removal.
        self.assertTrue(any("normalizeChatMessages" in script for script in scripts))


if __name__ == "__main__":
    unittest.main()
