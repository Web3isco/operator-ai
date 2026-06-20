import { NextResponse } from "next/server";
import { TwitterApi } from "twitter-api-v2";

function generateTimes(platforms: string[]): Record<string, string> {
  const times: Record<string, string> = {
    tiktok: "6:30 PM",
    twitter: "7:00 PM",
    linkedin: "8:00 AM",
    instagram: "5:00 PM",
  };
  const result: Record<string, string> = {};
  for (const p of platforms) {
    result[p] = times[p] || "6:00 PM";
  }
  return result;
}

export async function POST(request: Request) {
  try {
    const { platforms, content, mode } = await request.json();
    const results: Record<string, unknown> = {};

    if (mode === "live" && platforms.includes("twitter")) {
      const apiKey = process.env.TWITTER_API_KEY;
      const apiSecret = process.env.TWITTER_API_SECRET;
      const accessToken = process.env.TWITTER_ACCESS_TOKEN;
      const accessSecret = process.env.TWITTER_ACCESS_SECRET;

      if (apiKey && apiSecret && accessToken && accessSecret) {
        try {
          const client = new TwitterApi({
            appKey: apiKey,
            appSecret: apiSecret,
            accessToken: accessToken,
            accessSecret: accessSecret,
          });

          const thread = content?.platforms?.twitter?.thread;
          if (Array.isArray(thread) && thread.length > 0) {
            let prevId: string | undefined;
            const tweetIds: string[] = [];

            for (const tweet of thread) {
              const payload: { text: string; reply?: { in_reply_to_tweet_id: string } } = {
                text: tweet.slice(0, 280),
              };
              if (prevId) {
                payload.reply = { in_reply_to_tweet_id: prevId };
              }
              const response = await client.v2.tweet(payload);
              if (response.data?.id) {
                prevId = response.data.id;
                tweetIds.push(response.data.id);
              }
            }

            results.twitter = {
              status: "posted",
              tweetIds,
              time: "posted now",
            };
          } else {
            const response = await client.v2.tweet({
              text: "Posted via Operator AI",
            });
            results.twitter = {
              status: "posted",
              tweetId: response.data?.id,
              time: "posted now",
            };
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Twitter API error";
          const data = (err as { data?: unknown })?.data;
          results.twitter = {
            status: "error",
            error: msg,
            details: data,
            time: "failed",
          };
        }
      }
    }

    const remaining = platforms.filter((p: string) => p !== "twitter" || !results.twitter || results.twitter.status !== "posted");
    const times = generateTimes(remaining as string[]);

    for (const p of remaining as string[]) {
      if (!results[p]) {
        results[p] = { status: "scheduled", time: times[p] };
      }
    }

    if (!results.twitter) {
      results.twitter = { status: "scheduled", time: times.twitter || "7:00 PM" };
    }

    return NextResponse.json({ results });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
