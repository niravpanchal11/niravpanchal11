// Backend configuration for the portfolio site.
//
// Default (local / Docker): the FastAPI server in app.py serves this site and the API
// on the same origin, so API_BASE is "" and requests go to /chat and /send-email.
//
// GitHub Pages: the deploy workflow (.github/workflows/deploy-pages.yml) overwrites this
// file so the site calls the Supabase Edge Functions instead:
//   API_BASE = "<SUPABASE_URL>/functions/v1",  API_KEY = "<SUPABASE_PUBLISHABLE_KEY>"
// The publishable key is designed to be public; never put a secret key here.
window.PORTFOLIO_CONFIG = {
  API_BASE: location.protocol === "file:" ? "http://localhost:8000" : "",
  API_KEY: ""
};
