// Shared chatbot responder — same rules and matching as chatbot_kb.py
import knowledge from "./chatbot-knowledge.json" with { type: "json" };

type Rule = { keywords: string[]; answer: string };

const rules = (knowledge as { rules: Rule[]; fallback: string }).rules;
const fallback = (knowledge as { rules: Rule[]; fallback: string }).fallback;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Whole-word / phrase match, so "ai" doesn't match "email" or "available".
const compiled = rules.map((r) => ({
  patterns: r.keywords.map((w) => new RegExp(`(?<![a-z0-9])${escape(w)}(?![a-z0-9])`)),
  answer: r.answer,
}));

export function getResponse(userMessage: string): string {
  const m = userMessage.toLowerCase().trim();
  for (const rule of compiled) {
    if (rule.patterns.some((p) => p.test(m))) return rule.answer;
  }
  return fallback;
}
