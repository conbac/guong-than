# MIRRORA Online AI First — gateway setup

## Architecture
- The app performs only lightweight question/language/safety preflight locally.
- A successful online LLM response replaces the local draft; if the gateway is absent, times out, returns an error, hits quota, or fails quality review after one repair attempt, MIRRORA keeps its existing local reading.
- Only the question, selected feature/topic, and short textual reading evidence are sent. Camera frames, face images, video, microphone audio, and raw landmarks are never sent.
- Provider credentials exist only as Cloudflare Worker secrets.

## Initial provider
The first adapter targets Groq's OpenAI-compatible Chat Completions endpoint. Default model: openai/gpt-oss-120b. Check the actual account quota and current model availability before enabling public traffic; free quotas and model availability can change.

## Deploy gateway (requires the owner's Cloudflare and Groq accounts)
1. Create a Groq API key in the provider console.
2. Install Wrangler and authenticate: npm install -g wrangler, then wrangler login.
3. From gateway/, create a KV namespace: wrangler kv namespace create AI_RATE_LIMITS.
4. Replace the placeholder id in wrangler.toml with the returned namespace ID.
5. Set the provider key: wrangler secret put GROQ_API_KEY.
6. Optionally set model: wrangler secret put GROQ_MODEL (default is openai/gpt-oss-120b).
7. Deploy: wrangler deploy.
8. Copy the Worker HTTPS URL into ai/config.js as aiGatewayUrl, without adding /v1/reading.

The Worker requires KV and fails closed if the key or KV binding is missing. It enforces a starter limit of 20 requests/hour and 80/day per IP. Add Cloudflare dashboard rate-limiting/WAF rules before a public launch.

## Privacy / release gates
- Publish a clear opt-in notice before sending a question to an online provider.
- Review provider terms, data location, retention controls, and free-tier terms before enabling for end users.
- Do not send health, crisis, or high-stakes financial prompts to the model; the local safety route handles them.
- This branch is experimental. Do not merge into main, deploy the public app, or publish to Google Play before manual/privacy acceptance and explicit approval.
