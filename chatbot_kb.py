"""Rule-based responder for the portfolio chatbot.

The knowledge (keywords and answers) lives in
supabase/functions/_shared/chatbot-knowledge.json so that the FastAPI/Docker
backend and the Supabase Edge Function always give identical answers.
Edit that JSON file to change what the chatbot says.
"""
import json
import re
from pathlib import Path

_KB_PATH = Path(__file__).resolve().parent / "supabase" / "functions" / "_shared" / "chatbot-knowledge.json"

with _KB_PATH.open(encoding="utf-8") as fh:
    _KB = json.load(fh)

RULES = [(tuple(rule["keywords"]), rule["answer"]) for rule in _KB["rules"]]
FALLBACK = _KB["fallback"]


def _has(message: str, *words: str) -> bool:
    """Whole-word / phrase match, so 'ai' doesn't match 'email' or 'available'."""
    return any(re.search(r"(?<![a-z0-9])" + re.escape(w) + r"(?![a-z0-9])", message) for w in words)


def get_response(user_message: str) -> str:
    m = user_message.lower().strip()
    for words, answer in RULES:
        if _has(m, *words):
            return answer
    return FALLBACK
