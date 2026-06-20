# Operator AI — Anna App

> **One prompt, all platforms.**  
> Generate TikTok, Twitter/X, LinkedIn, and Instagram content from a single natural language command.

## How it works

1. User types a content brief in the bundle UI or via `#operator-ai` mention
2. Anna's LLM generates platform-specific structured output via the `content-generator` tool (using host sampling — no API key needed)
3. The UI renders each platform's content in an animated dark/light glassmorphism card layout
4. User copies, edits, or asks the Content Coach for refinements

## Architecture

```
anna-app/
├── app.json                     # App listing metadata
├── manifest.json                # AppManifest (schema 2)
├── bundle/                      # UI runtime (sandboxed iframe)
│   ├── index.html               #   Layout: prompt, platform chips, output cards
│   ├── app.js                   #   Connects AnnaAppRuntime, calls tools.invoke
│   ├── style.css                #   Glassmorphism dark/light with aurora blobs
│   ├── icon.svg                 #   App icon
│   └── anna-tool-ids.js         #   Tool ID mapping (auto-generated)
├── executas/
│   ├── content-generator/       # Node.js Executa tool plugin
│   │   ├── content_generator_plugin.js  # JSON-RPC 2.0 stdio plugin
│   │   ├── executa.json         #   Plugin manifest
│   │   └── package.json
│   └── content-coach/           # Declarative skill
│       ├── SKILL.md             #   Content strategy protocol
│       └── executa.json
└── sdk/nodejs/                  # Vendored Anna Executa SDK (sampling, storage, etc.)
    ├── index.js
    ├── sampling.js
    ├── storage.js
    ├── image.js
    ├── host_upload.js
    └── context.js
```

## Local development

```bash
# Install CLI
npm install

# Start dev harness (requires uv: https://docs.astral.sh/uv/)
npm exec anna-app dev --no-llm
# Opens at http://localhost:5180/
```

## Submission

- **Hackathon**: DoraHacks Anna AI-Native App Hackathon (June 2026)
- **File**: `operator-ai-submission-v2.zip` (25 KB)
- **Category**: Productivity / Content Creation

## What makes it Anna-native

- **No API keys**: Content generation uses Anna's `sampling/createMessage` reverse RPC — host owns model selection, billing, and quota
- **Sandboxed UI**: Bundle runs in Anna's iframe runtime with declared permissions (tools.invoke, chat.write_message, storage)
- **Tool + Skill combo**: A JSON-RPC 2.0 Executa tool handles generation via host LLM; a SKILL.md defines the conversation protocol
- **Multi-platform output**: One prompt → Twitter threads, LinkedIn posts, Instagram captions, TikTok shot-by-shot scripts — all in Story→Need→Answer→Proof format
