// POST /functions/v1/chat  { "message": "..." }  ->  { "response": "..." }
import { getResponse } from "../_shared/chatbot.ts";
import { guard, json } from "../_shared/http.ts";

Deno.serve(async (req) => {
  const blocked = guard(req);
  if (blocked) return blocked;

  try {
    const { message } = await req.json();
    if (typeof message !== "string" || !message.trim()) {
      return json(req, { response: "Please type a question." }, 400);
    }
    return json(req, { response: getResponse(message.slice(0, 500)) });
  } catch {
    return json(req, { response: "Sorry, I couldn't read that message." }, 400);
  }
});
