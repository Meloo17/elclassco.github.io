# AUREX — setup notes

AUREX is a new AI workspace frontend prepared on a separate branch. The previous EL CLASSCO version remains intact on \`main\` and in \`backup/elclassco-before-aurex\`.

## Included
- Responsive AUREX chat workspace
- Supabase email authentication
- Private per-user conversation history with Row Level Security
- Supabase Edge Function proxy for an OpenAI-compatible chat API
- Model selector (Core / Flash), mapped to provider models on the server
- Local TXT, MD, CSV and JSON text attachment support (2 MB max)

## Required setup before AI chat works
1. Run \`aurex-schema.sql\` in the Supabase SQL editor.
2. Deploy \`supabase/functions/aurex-chat/index.ts\` as the \`aurex-chat\` Edge Function.
3. Set Edge Function secrets:
   - \`AI_API_KEY\` — provider API key (server-side secret; never put it in browser code)
   - \`AI_MODEL\` — default model identifier
   - \`AI_ALLOWED_MODELS\` — optional comma-separated allow-list; first model is Core, second is Flash
   - \`AI_BASE_URL\` — optional OpenAI-compatible chat completions endpoint
4. Keep the existing \`admin-config.js\` with the Supabase URL and publishable/anon key. Browser publishable keys are public by design; RLS protects user data.
5. Publish this branch through GitHub Pages or merge after reviewing the preview.

## Important
The frontend does not fabricate AI replies. Until the Edge Function and provider secret are configured, chat displays the actual connection error. Never add a provider secret to \`index.html\`, \`aurex.js\`, or another public file.
