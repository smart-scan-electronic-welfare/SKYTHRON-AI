# SKYTHRON AI — Vercel deployment package

This package adds a floating SKYTHRON AI chat panel to the existing `SKYTHRON_WOW_Edition.html` dashboard.

## Files
- `index.html` — your original dashboard with the chat interface added.
- `api/chat.js` — secure Vercel serverless endpoint that calls the OpenAI Responses API.

## Important: the chat UI and the AI service are separate
The chat window appears in the website, but real AI replies require the server endpoint and an API key. Do not put your OpenAI API key in `index.html` or any browser JavaScript.

## Deploy to your existing Vercel project
1. Download and extract this ZIP.
2. In the folder you deploy to Vercel, place `index.html` at the project root.
3. Place the `api` folder beside `index.html`, so the path is exactly `api/chat.js`.
4. Deploy this folder to the same Vercel project that hosts your current SKYTHRON site.
5. In Vercel, open Project Settings → Environment Variables.
6. Add `OPENAI_API_KEY` with your own OpenAI API key as the value. Keep it secret.
7. Optionally add `OPENAI_MODEL` with a model your API project can access. The default in this package is `gpt-5.5`.
8. Redeploy after adding the environment variable.

## Test
Open your deployed site, log in, tap the floating ✦ button at the bottom-right, and ask: "How does Real Scan Mode work?"

If the panel opens but replies with a configuration message, the frontend is installed but the Vercel API route or environment variable has not been deployed correctly. If the API reports a model-access error, set `OPENAI_MODEL` to a model enabled for your API project and redeploy.

## Notes
- API usage is billed separately by the API provider and may require billing to be enabled.
- This is a basic text chat, not a literal copy of ChatGPT's entire product or feature set.
- The assistant is instructed to explain demo versus real RF measurements honestly and not claim that the site confirms drones.
- The browser keeps the current conversation in memory only; refreshing the page clears it.
