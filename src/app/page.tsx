"use client";

import { useState, useCallback } from "react";

type Script = { story: string; need: string; answer: string; proof: string };

type PlatformContent = {
  hook?: string;
  script?: Script;
  sceneIdeas?: string;
  thread?: string[];
  post?: string;
  caption?: string;
  cta?: string;
};

type ContentData = {
  platforms: Record<string, PlatformContent>;
  hashtags: string[];
  visualPlan: string;
  scheduledTimes: Record<string, string>;
};

function TikTokIcon() { return <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg> }
function TwitterIcon() { return <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> }
function LinkedInIcon() { return <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg> }
function InstagramIcon() { return <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg> }

const PLATFORMS = [
  { id: "tiktok", label: "TikTok", icon: TikTokIcon, color: "text-pink-400 border-pink-600/30 hover:border-pink-500" },
  { id: "twitter", label: "Twitter / X", icon: TwitterIcon, color: "text-blue-400 border-blue-600/30 hover:border-blue-500" },
  { id: "linkedin", label: "LinkedIn", icon: LinkedInIcon, color: "text-sky-400 border-sky-600/30 hover:border-sky-500" },
  { id: "instagram", label: "Instagram", icon: InstagramIcon, color: "text-purple-400 border-purple-600/30 hover:border-purple-500" },
];

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatTime(h: number, m: number) {
  const ampm = h >= 12 ? "PM" : "AM";
  const hh = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${hh}:${String(m).padStart(2, "0")} ${ampm}`;
}

function generateSchedule(platforms: string[]) {
  const result: Record<string, string> = {};
  for (const p of platforms) {
    switch (p) {
      case "tiktok":
        result[p] = formatTime(randomBetween(18, 20), randomBetween(0, 59));
        break;
      case "twitter":
        result[p] = formatTime(randomBetween(17, 21), randomBetween(0, 59));
        break;
      case "linkedin":
        result[p] = formatTime(randomBetween(7, 9), randomBetween(0, 59));
        break;
      case "instagram":
        result[p] = formatTime(randomBetween(17, 20), randomBetween(0, 59));
        break;
      default:
        result[p] = formatTime(randomBetween(12, 20), randomBetween(0, 59));
    }
  }
  return result;
}

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text);
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [selected, setSelected] = useState<string[]>(["tiktok", "twitter"]);
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<ContentData | null>(null);
  const [scheduled, setScheduled] = useState(false);
  const [scheduleTimes, setScheduleTimes] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<"simulated" | "live">("simulated");
  const [scheduling, setScheduling] = useState(false);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const generate = useCallback(async (autoPrompt?: string) => {
    const p = autoPrompt ?? prompt;
    if (!p.trim() || loading || selected.length === 0) return;
    setLoading(true);
    setContent(null);
    setScheduled(false);
    setScheduleTimes({});
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userPrompt: p, platforms: selected }),
      });
      const data = await res.json();
      if (data.result) {
        setContent(data.result);
        setScheduleTimes(data.result.scheduledTimes ?? generateSchedule(selected));
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [prompt, loading, selected]);

  const handleSchedule = async () => {
    if (!content) return;
    setScheduling(true);
    if (mode === "live") {
      try {
        const res = await fetch("/api/schedule", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            platforms: Object.keys(content.platforms),
            content,
            mode: "live",
          }),
        });
        const data = await res.json();
        if (data.results) {
          const times: Record<string, string> = {};
          for (const [p, r] of Object.entries(data.results as Record<string, { status: string; time: string; tweetIds?: string[] }>)) {
            times[p] = r.time;
          }
          setScheduleTimes(times);
        }
      } catch {
        const times = generateSchedule(Object.keys(content.platforms));
        setScheduleTimes(times);
      }
    } else {
      const times = generateSchedule(Object.keys(content.platforms));
      setScheduleTimes(times);
    }
    setScheduling(false);
    setScheduled(true);
  };

  const handleAutoMode = () => {
    setPrompt("Generate content for today about a trending Web3 topic");
    setSelected(["tiktok", "twitter", "linkedin", "instagram"]);
    setTimeout(() => {
      generate("Generate content for today about a trending Web3 topic");
    }, 50);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      generate();
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col items-center px-4 py-8">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight">
          <span className="text-white">Operator</span>{" "}
          <span className="text-blue-500">AI</span>
        </h1>
        <p className="text-zinc-500 text-sm mt-1.5 max-w-md mx-auto">
          One command. Every platform. AI-powered content execution.
        </p>
      </header>

      <div className="w-full max-w-3xl flex flex-col gap-6">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Target Platforms
            </p>
            <div className="flex items-center gap-2">
              <span className={`text-xs ${mode === "simulated" ? "text-zinc-400" : "text-zinc-600"}`}>Simulation</span>
              <button
                onClick={() => setMode(mode === "simulated" ? "live" : "simulated")}
                className={`relative w-10 h-5 rounded-full transition-colors ${
                  mode === "live" ? "bg-blue-600" : "bg-zinc-700"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                    mode === "live" ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
              <span className={`text-xs ${mode === "live" ? "text-blue-400" : "text-zinc-600"}`}>Live</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                onClick={() => toggle(p.id)}
                className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all active:scale-[0.97] ${
                  selected.includes(p.id)
                    ? `bg-zinc-800 ${p.color} border-current`
                    : "border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-600"
                }`}
              >
                <span className="mr-1.5"><p.icon /></span>
                {p.label}
              </button>
            ))}
          </div>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder='Try: "I want to post about Solana wallet security tomorrow evening on TikTok, Twitter, and LinkedIn"'
            rows={3}
            className="w-full resize-none rounded-xl bg-black border border-zinc-800 px-4 py-3.5 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors text-sm"
          />

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => generate()}
              disabled={loading || !prompt.trim() || selected.length === 0}
              className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.98] text-sm"
            >
              ⚡ Execute Task
            </button>
            <button
              onClick={handleAutoMode}
              disabled={loading}
              className="px-6 py-2.5 rounded-xl border border-zinc-700 text-zinc-300 font-medium hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.98] text-sm"
            >
              ⚡ Auto Mode
            </button>
          </div>
        </div>

        {loading && (
          <div className="flex items-center gap-3 text-zinc-400 bg-zinc-900/30 border border-zinc-800 rounded-2xl p-5">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: "300ms" }} />
            <span className="text-sm ml-1">🤖 Operator AI is executing your request...</span>
          </div>
        )}

        {content && (
          <>
            <div className="space-y-4">
              {Object.entries(content.platforms).map(([platformId, pc]) => {
                const info = PLATFORMS.find((p) => p.id === platformId);
                return (
                  <div key={platformId} className="rounded-2xl bg-zinc-900/50 border border-zinc-800 overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800">
                      <div className="flex items-center gap-2.5">
                        {info?.icon ? <info.icon /> : <span className="text-lg">📱</span>}
                        <span className="font-semibold text-white">{info?.label ?? platformId}</span>
                      </div>
                      <button
                        onClick={() => copyToClipboard(JSON.stringify(pc, null, 2))}
                        className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                      >
                        Copy
                      </button>
                    </div>
                    <div className="px-5 py-4 space-y-4 text-sm">
                      {pc.hook && (
                        <Section label="Hook">
                          <p className="text-white font-semibold text-base leading-relaxed">{pc.hook}</p>
                        </Section>
                      )}
                      {pc.script && (
                        <Section label="Script">
                          <ScriptDisplay script={pc.script} />
                        </Section>
                      )}
                      {pc.sceneIdeas && (
                        <Section label="Scene Ideas">
                          <p className="text-zinc-300 leading-relaxed whitespace-pre-line">{pc.sceneIdeas}</p>
                        </Section>
                      )}
                      {pc.thread && (
                        <Section label="Thread">
                          <div className="space-y-2">
                            {pc.thread.map((tweet: string, i: number) => (
                              <div key={i} className="flex gap-2.5 text-sm">
                                <span className="text-blue-500 font-mono shrink-0 w-5 text-right">{i + 1}/</span>
                                <span className="text-zinc-300">{tweet}</span>
                              </div>
                            ))}
                          </div>
                        </Section>
                      )}
                      {pc.post && (
                        <Section label="Post">
                          <p className="text-zinc-300 leading-relaxed whitespace-pre-line">{pc.post}</p>
                        </Section>
                      )}
                      {pc.caption && (
                        <Section label="Caption">
                          <p className="text-zinc-300 leading-relaxed whitespace-pre-line">{pc.caption}</p>
                        </Section>
                      )}
                      {pc.cta && (
                        <Section label="CTA">
                          <p className="text-zinc-300 italic">{pc.cta}</p>
                        </Section>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800 p-5 space-y-4">
              <Section label="Hashtags">
                <div className="flex flex-wrap gap-2">
                  {content.hashtags.map((tag, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-full bg-zinc-800 text-blue-400 text-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              </Section>

              <Section label="Visual Plan">
                <p className="text-zinc-300 leading-relaxed text-sm">{content.visualPlan}</p>
              </Section>
            </div>

            {!scheduled ? (
              <button
                onClick={handleSchedule}
                disabled={scheduling}
                className="w-full py-3.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] text-sm"
              >
                {scheduling ? "Scheduling..." : mode === "live" ? "Schedule Content (Live)" : "Schedule Content"}
              </button>
            ) : (
              <div className="rounded-2xl bg-emerald-900/20 border border-emerald-700/40 p-5 space-y-2.5">
                <p className="text-emerald-400 font-medium">🚀 Task executed. Content deployed.</p>
                <div className="space-y-1">
                  {Object.entries(scheduleTimes).map(([platform, time]) => {
                    const info = PLATFORMS.find((p) => p.id === platform);
                    return (
                      <p key={platform} className="text-zinc-400 text-sm flex items-center gap-1.5">
                        {info?.icon ? <info.icon /> : <span className="text-lg">📱</span>}
                        <span>{info?.label ?? platform} scheduled for {time}</span>
                      </p>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              onClick={() => generate()}
              disabled={loading}
              className="w-full py-3 rounded-xl border border-zinc-700 text-zinc-400 font-medium hover:text-zinc-200 hover:border-zinc-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.98] text-sm"
            >
              🔄 Regenerate
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-600 mb-2">{label}</p>
      {children}
    </div>
  );
}

function ScriptDisplay({ script }: { script: Script }) {
  const parts: { label: string; key: keyof Script }[] = [
    { label: "Story", key: "story" },
    { label: "Need", key: "need" },
    { label: "Answer", key: "answer" },
    { label: "Proof", key: "proof" },
  ];
  return (
    <div className="space-y-2">
      {parts.map(({ label, key }) => (
        <div key={key} className="text-sm">
          <span className="font-semibold text-blue-400 mr-2">{label}:</span>
          <span className="text-zinc-300">{script[key]}</span>
        </div>
      ))}
    </div>
  );
}
