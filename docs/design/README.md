# Designs

One folder per screen or component, written by the designer agent (`designing-ui` skill):
`docs/design/<slug>/README.md`, `index.html`, `<state>-<width>.png`. Implementers build UI only from
a folder here (`task add … --design docs/design/<slug>/`).

Design settings live in `harness.config.json` → `design` and are changed with
`node harness/cli.mjs design set` (or the dashboard Settings):

| Key | Values |
|---|---|
| `provider` | `agent-html` (default), `stitch`, `figma`, `none` |
| `approval` | `key-screens` (default: key screens need the human, the rest the reviewer), `human`, `auto` |
| `ui_paths` | globs of UI files; a change there without a design makes the loop create a design task first |

## Connecting Google Stitch (provider `stitch`)

Stitch exposes an MCP endpoint at `https://stitch.googleapis.com/mcp`; it needs a Stitch API key
(`STITCH_API_KEY`) or an OAuth token for a Google Cloud project. Google's SDK:
https://github.com/google-labs-code/stitch-sdk.

1. Get an API key in Stitch (account settings) and put it in `.env` as `STITCH_API_KEY`.
2. Register the server under the name **`stitch`** in each runtime the designer uses, following
   Stitch's MCP setup page: Claude Code `claude mcp add …` (check with `claude mcp list`), Codex
   `[mcp_servers.stitch]` in `~/.codex/config.toml`. The designer's tool list already allows `mcp__stitch`.
3. Mark it done: `node harness/cli.mjs req done <R-ID>` (the kickoff created that requirement).

If the server is missing during a run, the designer falls back to agent-html for that task and opens
a risk issue, so the loop does not stop.

## Figma (provider `figma`)

Register a Figma MCP server under the name **`figma`** and link the frames in the specs.
