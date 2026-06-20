#!/usr/bin/env node

"use strict";

const path = require("node:path");

const sdkDir = path.resolve(__dirname, "..", "..", "sdk", "nodejs");

let SamplingClient, SamplingError, PROTOCOL_VERSION_V2;
try {
  const sdk = require(sdkDir);
  SamplingClient = sdk.SamplingClient;
  SamplingError = sdk.SamplingError;
  PROTOCOL_VERSION_V2 = sdk.PROTOCOL_VERSION_V2;
} catch {
  const sdk = require("@anna/executa-sdk");
  SamplingClient = sdk.SamplingClient;
  SamplingError = sdk.SamplingError;
  PROTOCOL_VERSION_V2 = sdk.PROTOCOL_VERSION_V2;
}

const MANIFEST = {
  display_name: "Content Generator",
  version: "1.0.0",
  description: "Generates structured multi-platform social media content via host LLM sampling.",
  author: "Operator AI",
  host_capabilities: ["llm.sample"],
  tools: [
    {
      name: "generate",
      description: "Generate structured content for specified social media platforms from a user prompt.",
      parameters: [
        { name: "prompt", type: "string", description: "The content brief or topic description", required: true },
        { name: "platforms", type: "array", items: { type: "string" }, description: "Target platforms: twitter, linkedin, instagram, tiktok", required: false, default: ["twitter"] },
      ],
    },
  ],
  runtime: { type: "node", min_version: "18.0.0" },
};

function writeFrame(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

const sampling = new SamplingClient({ writeFrame });

function makeResponse(id, { result, error } = {}) {
  const out = { jsonrpc: "2.0", id };
  if (error) out.error = error;
  else out.result = result;
  return out;
}

function handleInitialize(reqId, params) {
  const proto = (params && params.protocolVersion) || "1.1";
  if (proto !== PROTOCOL_VERSION_V2) {
    sampling.disable(`host offered protocolVersion=${proto}; sampling requires v2`);
  }
  return makeResponse(reqId, {
    result: {
      protocolVersion: proto === PROTOCOL_VERSION_V2 ? "2.0" : "1.1",
      serverInfo: { name: MANIFEST.display_name, version: MANIFEST.version },
      client_capabilities: proto === PROTOCOL_VERSION_V2 ? { sampling: {} } : {},
      capabilities: {},
    },
  });
}

function platformLabel(p) {
  const map = { twitter: "Twitter/X", linkedin: "LinkedIn", instagram: "Instagram", tiktok: "TikTok" };
  return map[p] || p;
}

function platformContentPrompt(platform, userPrompt) {
  const templates = {
    twitter: `Create a Twitter/X thread (3-5 tweets) about: "${userPrompt}"

Structure each tweet as a numbered entry with \`tweet\` and \`cta\`.
Follow the Story → Need → Answer → Proof format.
Keep each tweet under 280 characters.
Include relevant hashtags in the last tweet.
Return as a JSON object with the platform name as key.`,

    linkedin: `Create a LinkedIn post about: "${userPrompt}"

Structure: Hook → Story → Insight → Call to Action.
Write in a professional but conversational tone (first-person).
Length: 150-300 words.
Include 3-5 relevant hashtags at the end.
Return as a JSON object with the platform name as key.`,

    instagram: `Create an Instagram caption about: "${userPrompt}"

Structure: Hook → Body → CTA → Hashtags (8-12).
Tone: Inspirational and engaging.
Length: 100-220 words.
Suggest a visual description in a \`visual\` field.
Return as a JSON object with the platform name as key.`,

    tiktok: `Create a TikTok script about: "${userPrompt}"

Structure: Hook (0-3s) → Body → CTA.
Format as a shot-by-shot script with \`scene\`, \`text\`, and \`duration\` fields.
Keep the script under 60 seconds total.
Include trending sounds/music suggestions in a \`audio\` field.
Tone: Energetic and authentic.
Return as a JSON object with the platform name as key.`,
  };
  return templates[platform] || templates.twitter;
}

async function handleGenerate(args, invokeId) {
  const prompt = String(args.prompt || "");
  if (!prompt.trim()) {
    return { content: [], note: "empty prompt" };
  }

  let platforms = args.platforms || ["twitter"];
  if (!Array.isArray(platforms)) platforms = [platforms];
  platforms = platforms.filter(Boolean);

  const results = [];

  for (const p of platforms) {
    const systemPrompt = `You are an expert social media content strategist. You generate platform-specific content that drives engagement. Always follow the Story → Need → Answer → Proof framework. Return ONLY valid JSON. No markdown, no code fences, no preamble.`;

    const userMsg = platformContentPrompt(p, prompt);

    const result = await sampling.createMessage({
      messages: [
        { role: "user", content: { type: "text", text: userMsg } },
      ],
      maxTokens: 1024,
      systemPrompt,
      metadata: { executa_invoke_id: invokeId, tool: "generate", platform: p },
      timeoutMs: 60_000,
    });

    const content = result.content || {};
    let text = (content.type === "text" ? content.text : "") || "";

    let parsed;
    try {
      const cleaned = text.replace(/```json\s*/gi, "").replace(/```\s*$/gm, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = { [p]: { text } };
    }

    const platformData = parsed[p] || parsed;
    const entry = { platform: p };

    switch (p) {
      case "twitter":
        entry.type = "Thread";
        entry.body = formatTwitterThread(platformData);
        break;
      case "linkedin":
        entry.type = "Post";
        entry.body = formatLinkedInPost(platformData);
        break;
      case "instagram":
        entry.type = "Caption";
        entry.body = formatInstagramCaption(platformData);
        break;
      case "tiktok":
        entry.type = "Script";
        entry.body = formatTikTokScript(platformData);
        break;
      default:
        entry.type = "Content";
        entry.body = text;
    }

    results.push(entry);
  }

  return {
    prompt,
    platforms,
    content: results,
    model: results.length > 0 ? results[0].model : null,
  };
}

function formatTwitterThread(data) {
  if (typeof data === "string") return data;
  if (Array.isArray(data)) {
    return data.map((t, i) => {
      const text = t.tweet || t.text || t.content || String(t);
      const cta = t.cta ? `\n\n${t.cta}` : "";
      return `${i + 1}/${data.length} ${text}${cta}`;
    }).join("\n\n---\n\n");
  }
  const tweets = data.tweets || data.thread || [];
  if (tweets.length > 0) return formatTwitterThread(tweets);
  return JSON.stringify(data, null, 2);
}

function formatLinkedInPost(data) {
  if (typeof data === "string") return data;
  const parts = [];
  if (data.hook) parts.push(data.hook);
  if (data.story) parts.push(data.story);
  if (data.insight || data.body) parts.push(data.insight || data.body);
  if (data.call_to_action || data.cta) parts.push(data.call_to_action || data.cta);
  if (data.hashtags || data.tags) {
    const tags = Array.isArray(data.hashtags || data.tags) ? (data.hashtags || data.tags) : [];
    if (tags.length) parts.push("\n" + tags.map(t => t.startsWith("#") ? t : `#${t}`).join(" "));
  }
  if (parts.length > 0) return parts.join("\n\n");
  return data.text || data.post || JSON.stringify(data, null, 2);
}

function formatInstagramCaption(data) {
  if (typeof data === "string") return data;
  const parts = [];
  if (data.hook) parts.push(data.hook);
  if (data.body || data.caption) parts.push(data.body || data.caption);
  if (data.call_to_action || data.cta) parts.push(data.call_to_action || data.cta);
  if (data.hashtags || data.tags) {
    const tags = Array.isArray(data.hashtags || data.tags) ? (data.hashtags || data.tags) : [];
    if (tags.length) parts.push("\n" + tags.map(t => t.startsWith("#") ? t : `#${t}`).join(" "));
  }
  if (data.visual) {
    parts.unshift(`[Visual: ${data.visual}]`);
  }
  if (parts.length > 0) return parts.join("\n\n");
  return data.text || JSON.stringify(data, null, 2);
}

function formatTikTokScript(data) {
  if (typeof data === "string") return data;
  if (data.scenes && Array.isArray(data.scenes)) {
    return data.scenes.map((s, i) => {
      const scene = `Scene ${i + 1} (${s.duration || "?"}s): ${s.scene || s.description || ""}`;
      const text = s.text ? `\nText: ${s.text}` : "";
      return scene + text;
    }).join("\n\n") + (data.audio ? `\n\nAudio: ${data.audio}` : "");
  }
  const parts = [];
  if (data.hook) parts.push(`HOOK (0-3s): ${data.hook}`);
  if (data.body) parts.push(`BODY: ${data.body}`);
  if (data.call_to_action || data.cta) parts.push(`CTA: ${data.call_to_action || data.cta}`);
  if (data.audio) parts.push(`Audio: ${data.audio}`);
  if (parts.length > 0) return parts.join("\n\n");
  return data.text || data.script || JSON.stringify(data, null, 2);
}

async function handleInvoke(reqId, params) {
  const tool = params && params.tool;
  const args = (params && params.arguments) || {};
  const invokeId = (params && params.invoke_id) || "";

  if (tool !== "generate") {
    return makeResponse(reqId, { error: { code: -32601, message: `Unknown tool: ${tool}` } });
  }
  try {
    const data = await handleGenerate(args, invokeId);
    return makeResponse(reqId, { result: { success: true, tool, data } });
  } catch (err) {
    if (err instanceof SamplingError) {
      return makeResponse(reqId, { error: { code: err.code, message: err.message, data: err.data } });
    }
    return makeResponse(reqId, { error: { code: -32603, message: `Tool failed: ${err.message}` } });
  }
}

async function handleMessage(line) {
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    writeFrame(makeResponse(null, { error: { code: -32700, message: "Parse error" } }));
    return;
  }

  if (!("method" in msg)) {
    if (!sampling.dispatchResponse(msg)) {
      process.stderr.write(`unmatched response id=${JSON.stringify(msg.id)}\n`);
    }
    return;
  }

  const { method, id: reqId } = msg;
  const params = msg.params || {};
  let resp;
  switch (method) {
    case "initialize": resp = handleInitialize(reqId, params); break;
    case "describe":   resp = makeResponse(reqId, { result: MANIFEST }); break;
    case "invoke":     resp = await handleInvoke(reqId, params); break;
    case "health":     resp = makeResponse(reqId, { result: { status: "healthy", version: MANIFEST.version } }); break;
    case "shutdown":   resp = makeResponse(reqId, { result: { ok: true } }); break;
    default:           resp = makeResponse(reqId, { error: { code: -32601, message: `Method not found: ${method}` } });
  }
  if (reqId != null) writeFrame(resp);
}

function main() {
  process.stderr.write("content-generator plugin started\n");
  const readline = require("node:readline");
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    handleMessage(trimmed).catch((err) => {
      process.stderr.write(`handler error: ${err.stack || err}\n`);
    });
  });
  rl.on("close", () => process.exit(0));
}

main();
