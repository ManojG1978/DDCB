# Hosted application source

Include cohorts.mjs and app/Cohorts.jsx for [multi-family comparisons](../docs/cohorts.md). Migration 0002 adds a plans table named cohorts and a nullable link on rounds. Existing families remain standalone. Test upgrades on isolated data. Run node --test portal/access.test.mjs portal/parity.test.mjs from the repository root.

See [Study workspace](../docs/organiser.md) for operational limits. Overlay operations.mjs and app/Studio.jsx alongside the original files and apply all numbered migrations in order. The study API uses the same owner gate. Database batches reserve new assignments atomically. The request revision guard prevents duplicate concurrent attempts. Do not delete an assignment in order to reuse its account.

### Provider controls

No runtime provider is enabled by default. The local ignored .env.local is outside the Sites repository and is never propagated. Only after separate approval, configure a server secret named OPENAI_API_KEY or ANTHROPIC_API_KEY through the host and set DDCB_ENABLE_PAID to the exact string yes for an authorised deployment. Require independent consent for external processing and enforce provider spending limits. Remove the switch and redeploy to disable. The UI also asks for confirmation for each request. Do not put keys in browser fields, source files, GitHub Actions or logs.

The adapters target [OpenAI Responses](https://developers.openai.com/api/reference/resources/responses) with store disabled and [Anthropic Messages](https://platform.claude.com/docs/en/api/messages/create). A request does not include the reference inventory, private notes or reviews. Inspect the supplied prompt itself before authorising. The store setting does not guarantee zero retention. No live provider compatibility or spend has been tested.

Run `node --test portal/access.test.mjs portal/parity.test.mjs` from the DDCB root with Node 24 and Python. These tests include simulated providers and Python score parity. The loopback Chrome rehearsal also exercises allocation and a completed fictional study.

This directory contains the DDCB application layer for a Sites Vinext project with a Cloudflare Worker and D1. The platform starter, project registration, project ID, hosting credentials and live database are intentionally separate. GitHub pushes do not automatically deploy to the private pilot. See [operator guide](../docs/hosted.md).

## Maintenance

Use a fresh Sites Vinext starter for a separate deployment or open the existing registered project through the Sites source workflow. Overlay app/, db/schema.ts, pilot.mjs, cloudflare-env.d.ts and drizzle/ in the starter root. Keep the starter's server-only app/chatgpt-auth.ts helper and hosting integration. Use a D1 binding named DB. Use a fresh database for a new deployment. Preserve migration history on upgrades. Never edit a migration after application.

Set DDCB_OWNER as a private runtime environment variable containing the site owner's exact sign-in email. Keep the site owner-private or explicitly allowlisted. Trust identity only from the platform's authenticated request boundary. **Never expose a local preview or an unprotected Worker directly to the internet.** A caller on an untrusted server could supply identity headers. Changes to the owner's sign-in address require updating the binding and redeploying.

## Tests

From this directory run `node --test access.test.mjs` with Node 24. It exercises the deployed handler logic against in-memory SQLite with fictional authenticated identities. No API keys, Sites account or network required.

In an isolated starter checkout, install dependencies and build with the Sites helpers. Apply the SQL to local D1 before preview. Start the local build bound to 127.0.0.1 on port 8916 with DDCB_OWNER set to organiser@example.invalid. Run `node check.cjs` with Playwright and Chrome available. The script is fixed to loopback and uses fictional identities. Never target a real deployment. Verify the site owner, viewer allowlist and sign-in flow separately after deployment. Run the main repository's Python and browser checks as well.

The study owner is responsible for retention, access removal and any exports. Do not add private data, runtime secrets, deployment state or session logs to this directory.
