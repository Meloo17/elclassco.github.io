# AUREX Live Screen Analysis

This function receives one JPEG frame at a time from the user's explicitly shared browser screen and asks Gemini to inspect it.

## Deploy

In the Supabase project for AUREX, create a new Edge Function named `aurex-screen` and paste the source from `supabase/functions/aurex-screen/index.ts`.

The project already has a `GEMINI_API_KEY` secret for the existing chat function. Supabase supplies `SUPABASE_URL` and `SUPABASE_ANON_KEY` to Edge Functions. Do not put any API key in frontend files.

Deploy the function with JWT verification enabled. The function independently validates the caller's bearer token.

## Privacy and limits

- The browser asks the user to choose a screen/window and has an obvious stop control.
- Frames are sent only while live analysis is enabled, at most once every 5 seconds.
- Screen frames are sent to Gemini for analysis. Do not share password managers, private messages, payment pages, or other sensitive screens.
- This is repeated image analysis, not a continuous video WebSocket session. The model sees sampled frames, not every moment.
- Gemini free-tier availability and quotas vary. Repeated analysis can use quota quickly.
