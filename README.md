## OpenAgentSchool TinyClaw Architecture Academy

Interactive educational app for learning production-ready multi-agent architecture patterns with TinyClaw.

**GitHub Repository Description:**
Educational TinyClaw architecture academy by OpenAgentSchool for learning production-ready multi-agent orchestration patterns.

## Attribution

This project is inspired by and attributes core architecture concepts to the original TinyClaw repository:
- https://github.com/jlia0/tinyclaw/

## Run Locally

**Prerequisites:**
- Node.js
- Model provider access (at least one): OpenRouter, Azure OpenAI, OpenAI, Anthropic Claude, or Google Gemini
- Hardware:
   - CPU: 4+ cores recommended
   - RAM: 8 GB minimum (16 GB recommended)
   - Storage: 5+ GB free SSD
   - Network: stable internet for API/model access


1. Install dependencies:
   `npm install`
2. Set environment variables in [.env.local](.env.local):
   - `VITE_OPENROUTER_API_KEY` (required)
   - `VITE_OPENROUTER_MODEL` (required)
   - `VITE_OPENROUTER_SITE_URL` (optional)
   - `VITE_OPENROUTER_SITE_NAME` (optional)
   - `VITE_OPENROUTER_FALLBACK_MODELS` (optional, comma-separated)
   - Note: This app's built-in Tutor currently calls OpenRouter from the client.
3. Run the app:
   `npm run dev`
