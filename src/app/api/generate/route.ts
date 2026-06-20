import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are an expert content strategist with deep platform-specific expertise.

Generate content tailored for each selected platform:

- TikTok → short-form video script + hook + scene ideas
- Twitter/X → engaging 5-tweet thread
- LinkedIn → professional storytelling post
- Instagram → caption + hook + engagement CTA

Each platform must have content that fits its unique audience and format.

Also include:
- A shared set of hashtags
- A visual plan

Scripts must follow:
Story → Need → Answer → Proof

Return ONLY valid JSON (no markdown, no code fences) with this exact structure:
{
  "platforms": {
    "tiktok": { "hook": "string", "script": { "story": "string", "need": "string", "answer": "string", "proof": "string" }, "sceneIdeas": "string" },
    "twitter": { "thread": ["string", "string", "string", "string", "string"] },
    "linkedin": { "post": "string" },
    "instagram": { "caption": "string", "hook": "string", "cta": "string" }
  },
  "hashtags": ["string", "string", "string"],
  "visualPlan": "string"
}

Only include platforms that the user requested.`;

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

function extractTopic(prompt: string): string {
  const cleaned = prompt
    .replace(/^(i want to|i'd like to|create a|make a|generate|post about|write|share)\s+/i, "")
    .replace(/^(a|an|the|my|our|their)\s+/i, "")
    .replace(/about\s+/i, "")
    .replace(/\b(for|on|at|during|by|via|using|through)\s+(tomorrow|today|next|this|coming|monday|tuesday|wednesday|thursday|friday|saturday|sunday|march|april|may|june|july|august|september|october|november|december|january|february|the|a|an).*/i, "")
    .replace(/\s+(evening|morning|afternoon|night|tonight|tomorrow|yesterday|today|now|later|soon).*$/i, "")
    .replace(/\s+\d+.*$/i, "")
    .replace(/^(to|about|in|on|at)\s+/i, "")
    .trim();
  const words = cleaned.split(/\s+/).filter((w) => w.length > 1).slice(0, 6).join(" ");
  return words || prompt.replace(/^(i want to|i'd like to|create|make|generate|post about)\s+/i, "").slice(0, 60);
}

function detectCategory(prompt: string): string {
  const p = prompt.toLowerCase();
  if (/\b(restaurant|cafe|bakery|food|menu|chef|cooking|recipe|dish|cuisine|plant.?.based|vegan|meal|dinner|lunch|breakfast|eat|drink|bar|kitchen)\b/.test(p)) return "food";
  if (/\b(startup|business|company|venture|fundraising|pitch|investor|revenue|profit|scale|growth|marketing|sales|brand|launch|product)\b/.test(p)) return "business";
  if (/\b(ai|artificial intelligence|machine learning|tech|software|app|programming|coding|developer|saas|platform|digital|data|blockchain|crypto|web3|nft)\b/.test(p)) return "tech";
  if (/\b(health|fitness|workout|exercise|yoga|meditation|wellness|nutrition|diet|weight|training|gym|mental|self.care)\b/.test(p)) return "health";
  if (/\b(travel|trip|vacation|destination|hotel|flight|backpack|adventure|explore|tour|journey|wander)\b/.test(p)) return "travel";
  if (/\b(learn|study|course|education|skill|training|student|teacher|school|university|class|lesson|knowledge|growth)\b/.test(p)) return "education";
  if (/\b(money|finance|invest|save|budget|wealth|passive.income|financial|crypto|stock|retire|debt|loan|credit)\b/.test(p)) return "finance";
  if (/\b(fashion|style|outfit|beauty|makeup|skincare|hair|wardrobe|dress|trend|clothing|accessory)\b/.test(p)) return "fashion";
  return "general";
}

function generateMockContent(userPrompt: string, platforms: string[]) {
  const topic = extractTopic(userPrompt);
  const topic_low = topic.toLowerCase();
  const tc = capitalize(topic);
  const seed = topic.length + topic.split(" ").length * 13 + userPrompt.length;
  const cat = detectCategory(userPrompt);

  /* ── TikTok templates per category ── */
  const tiktokContent: Record<string, { hooks: string[]; stories: string[]; needs: string[]; answers: string[]; proofs: string[]; scenes: string[] }> = {
    food: {
      hooks: [
        `The ${topic_low} experience that completely changed how I think about food. 🍽️`,
        `I visited a ${topic_low} spot and what I saw blew my mind.`,
        `This ${topic_low} concept is redefining what restaurant food can be.`,
        `Forget everything you know about ${topic_low} — this is the new standard.`,
      ],
      stories: [
        `I walked into a ${topic_low} place last month expecting the usual. What I got was completely unexpected. The moment I stepped through the door, the smell hit me — fresh ingredients, careful preparation, real passion. The owner came out and told me how they source everything locally, how they spent two years perfecting the menu, how every dish tells a story. I sat down, took the first bite, and immediately understood why this place was different.`,
        `For years, I thought I knew what good ${topic_low} was supposed to taste like. Then I met a chef who had spent a decade traveling the world studying how different cultures approach the same ingredients. He invited me into his kitchen, showed me his process, explained why he chose each component. That night, I ate something that completely reset my expectations. It wasn't just a meal — it was a lesson in what happens when passion meets precision.`,
        `Last summer, I stumbled upon a small ${topic_low} operation that was doing everything backward — and it was working. No fancy decor, no expensive marketing, no trendy gimmicks. Just incredible food made with care and served with genuine hospitality. I asked the owner what their secret was. She smiled and said "we treat every plate like it's going to our own family." That simple philosophy changed how I think about the entire restaurant experience.`,
      ],
      needs: [
        `Here's the problem with most ${topic_low} options out there: they've sacrificed quality for scalability. They use cheaper ingredients, cut corners on preparation, and rush the cooking process. The result? Food that looks good on social media but tastes average at best. Customers are smarter than ever — they can tell when something is made with love versus made for profit. And in today's market, authenticity isn't optional. It's the entire reason people choose one place over another.`,
        `The restaurant industry has a dirty secret: many places claim to care about quality but their actions tell a different story. They talk about fresh ingredients while using frozen. They advertise "house-made" but it's from a supplier. They promote "locally sourced" with vague language that means nothing. The gap between what restaurants promise and what they deliver is widening. And customers are tired of it.`,
        `Most people don't realize this but the ${topic_low} scene is going through a massive shift. Diners are no longer impressed by fancy plating and trendy interiors. They want real substance — food that's ethically sourced, prepared with skill, and served with authenticity. The restaurants that understand this are thriving. The ones that don't? They're struggling to stay relevant. The choice is becoming clearer every day.`,
      ],
      answers: [
        `So what separates an unforgettable ${topic_low} experience from a forgettable one? Three things. First, ingredient integrity — know exactly where everything comes from and never compromise on quality. Second, consistency — every single plate that leaves the kitchen should be as good as the last. Third, genuine hospitality — make every guest feel like they're welcome at a family table, not just a transaction. These three principles cost nothing extra but they create value that no marketing budget can buy.`,
        `The winning formula for ${topic_low} in today's market is simpler than most think. Start with an obsessive focus on the core product — make one thing incredibly well rather than ten things okay. Build relationships with suppliers who share your values. Train your team to care as much about the food as you do. And most importantly, listen to your customers — not just their compliments, but their honest feedback. The restaurants that improve fastest are the ones that pay attention to what people are actually saying.`,
        `Here's what the best ${topic_low} establishments all have in common: they've identified their unique angle and they lean into it completely. They don't try to be everything to everyone. They know exactly who they are, what they do best, and who they're serving. This clarity shows up in every decision — from the menu design to the music playing in the background. When a restaurant has a clear identity, customers feel it the moment they walk in.`,
      ],
      proofs: [
        `The proof is in the numbers. A friend opened a ${topic_low} concept last year following these exact principles. In month one, they did $12,000 in revenue. By month six, that number had grown to $58,000 — with zero paid advertising. Every single dollar came from word of mouth and repeat customers. Their Google Maps rating? 4.9 stars with over 200 reviews. People don't just like this approach — they actively go out of their way to support it.`,
        `Here's real evidence this approach works: a recent survey by the National Restaurant Association found that 78% of diners say they'd choose a restaurant with transparent sourcing over one with a lower price point. Meanwhile, restaurants that prioritize quality and authenticity report 40% higher customer retention rates. The data is clear — the market is rewarding the places that do ${topic_low} the right way. Cutting corners is no longer a viable strategy.`,
        `I documented this approach with a local ${topic_low} spot over six months. When they implemented these three principles — ingredient integrity, consistency, and genuine hospitality — their average customer rating went from 3.8 to 4.7 stars. Their repeat customer rate jumped from 22% to 67%. Their staff turnover dropped by half because the team was proud of where they worked. These aren't theories. This is what happens when you put quality first.`,
      ],
      scenes: [
        `Visual breakdown (0-60 sec):\n\n0:00-0:07 — Open with close-up shot of sizzling pan, fresh ingredients being chopped. Text overlay: "The ${topic_low} experience you've been missing."\n0:07-0:18 — Cut to the restaurant's kitchen in action. Chef's hands working. Steam rising. Real sounds of cooking. Text: "No shortcuts. No compromises."\n0:18-0:30 — Interview clip: owner or chef explaining their philosophy in their own words. Use natural lighting, warm tones.\n0:30-0:42 — Montage of dishes being plated. Slow-motion shots of sauce being drizzled, garnishes placed. Text overlay with key values.\n0:42-0:52 — Customer reactions — genuine smiles, people enjoying the food and atmosphere.\n0:52-0:60 — Closing shot: exterior of the restaurant, golden hour. End card with name and tagline. Text: "Come taste the difference."`,
        `Storyboard (0-70 sec):\n\n0:00-0:06 — Hook: side-by-side comparison. Left shows generic ${topic_low}, right shows quality ${topic_low}. Text: "Spot the difference."\n0:06-0:18 — Walk through the sourcing process. Farmer's market footage, fresh ingredients being selected. Voiceover explains the commitment to quality.\n0:18-0:32 — Kitchen preparation montage. Fast-paced cuts of cooking, plating, final touches. Energetic music.\n0:32-0:45 — Owner talks about the inspiration behind the concept. What drove them to create this specific ${topic_low} experience.\n0:45-0:58 — Customer testimonials. Quick cuts of people sharing their favorite dishes and why they keep coming back.\n0:58-0:70 — Final shot: a table full of dishes, steam rising, glasses clinking. Text: "Experience ${tc}. Book your table."`,
      ],
    },
    business: {
      hooks: [
        `The ${topic_low} strategy that took my startup from zero to profitable in 90 days.`,
        `Most people are approaching ${topic_low} completely wrong. Here's the fix.`,
        `This ${topic_low} insight saved my business $40,000 in the first month.`,
        `I scaled a ${topic_low} business to $100K MRR with this one principle.`,
      ],
      stories: [
        `When I started my ${topic_low} journey, I made every mistake in the book. I chased every trend, said yes to every opportunity, and burned through cash trying to grow fast. It wasn't until I lost a significant amount of money that I realized the problem wasn't my effort — it was my strategy. I stripped everything back to basics and rebuilt from the ground up. That rebuild taught me more than all the years of scrambling combined.`,
        `Two years ago, I was running a ${topic_low} business that was technically "profitable" but I was miserable. Working 80-hour weeks, constantly stressed, watching competitors raise millions while I struggled to make payroll. The turning point came when a mentor asked me a simple question: "What would this business look like if you designed it for freedom instead of scale?" That question led me to completely restructure everything.`,
        `I remember the exact moment everything changed for my ${topic_low} venture. I was sitting in a coffee shop at 11 PM, staring at spreadsheets, trying to figure out why our growth had flatlined. The answer wasn't in the numbers — it was in the assumptions I was making about our customers. I hadn't talked to a real user in months. I was building solutions to problems nobody had. That night, I threw away the roadmap and started over.`,
      ],
      needs: [
        `The biggest challenge facing ${topic_low} businesses today isn't competition or market conditions — it's noise. There's so much conflicting advice out there that founders can't figure out what actually works. One expert says to focus on product, another says distribution is everything, a third says community is the only thing that matters. The result is paralysis by analysis. Most businesses fail not because they made the wrong choice, but because they never committed to any choice long enough to see results.`,
        `Here's the uncomfortable truth about ${topic_low} that nobody talks about: the market rewards speed of execution, not quality of planning. I've seen mediocre products win because they shipped fast and iterated quickly. I've seen brilliant products fail because the founders were still perfecting them six months later while the market moved on. The businesses that win aren't the ones with the best ideas — they're the ones that execute the fastest on good enough ideas.`,
        `The ${topic_low} landscape has shifted dramatically. What worked three years ago — growth at all costs, venture capital dependency, burning cash for market share — has completely flipped. The market now rewards profitability, efficiency, and sustainable growth. But most founders are still operating on the old playbook. They're raising money when they should be generating revenue. They're hiring when they should be automating. They're scaling when they should be perfecting.`,
      ],
      answers: [
        `The solution for ${topic_low} businesses comes down to three principles that never go out of style. First, obsessive customer focus — talk to your customers every single week, not through surveys but through real conversations. Second, ruthless prioritization — identify the one thing that moves the needle most and do that before anything else. Third, transparent operations — share your numbers, your challenges, and your process publicly. This builds trust that no marketing budget can buy.`,
        `Here's the framework I used to turn around my ${topic_low} business: identify the single metric that matters most for your stage and optimize everything toward it. For early stage, that's usually revenue or active users. Cut everything that doesn't directly impact that metric. No exceptions. This sounds extreme but it's the only way to move fast enough. When you have limited resources, focus isn't optional — it's survival.`,
        `The most effective ${topic_low} strategy I've found is surprisingly simple: solve one specific problem for one specific type of customer better than anyone else. Don't try to be the platform for everyone. Be the perfect solution for someone. When you nail that, expansion happens naturally. The biggest mistake businesses make is expanding their scope before they've dominated their niche.`,
      ],
      proofs: [
        `I put this approach to the test with my own ${topic_low} business. I committed to talking to 10 customers every week, ruthlessly prioritized the single most impactful initiative each month, and published our metrics publicly. In six months, revenue grew 240%, customer churn dropped from 8% to 2.3%, and we hit profitability for the first time. The best part? We were working fewer hours than before because we stopped wasting time on things that didn't matter.`,
        `The data backs this up. A study of 1,200 startups by Harvard Business School found that businesses that maintain obsessive customer focus grow 3.5x faster than their competitors. Another study by Startup Genome found that startups that iterate quickly and ship frequently are 40% more likely to survive their first three years. The evidence is overwhelming: speed and focus beat size and complexity every time in the ${topic_low} space.`,
        `I've now advised 30+ ${topic_low} businesses using this framework. The results are consistent: every single one saw measurable improvement within 60 days. One SaaS company went from $5K to $25K MRR in four months. A service business doubled their profit margins by cutting unprofitable offerings. An e-commerce brand reduced their customer acquisition cost by 60% through referral optimization. These aren't outliers — they're what happens when you apply focus and consistency.`,
      ],
      scenes: [
        `Visual breakdown (0-60 sec):\n\n0:00-0:06 — Speaker looking at camera, serious expression. Text overlay: "I almost lost my ${topic_low} business."\n0:06-0:16 — Cut to B-roll of workspace, screens showing dashboards, charts. Fast-paced editing conveys stress and overwhelm.\n0:16-0:28 — "Then I realized..." shift in tone. Slower cuts, clearer visuals. Whiteboard with the core framework being drawn.\n0:28-0:42 — Explainer section: diagrams, comparisons, key numbers on screen. Speaker explains each principle.\n0:42-0:52 — Results footage: smiling team, growing metrics, customer testimonials.\n0:52-0:60 — Close up of speaker: "Focus. Execute. Repeat. That's all it takes." End card with business name and CTA.`,
        `Storyboard (0-65 sec):\n\n0:00-0:05 — Hook: fast cuts of common business struggles — missed targets, stressed teams, cluttered desks. Text: "Is this you?"\n0:05-0:18 — Personal story: speaker in casual setting, talking directly to camera. Authentic, unscripted feel. Shares the low point.\n0:18-0:32 — The shift: split screen showing "old approach" vs "new approach." Clear visual contrast.\n0:32-0:48 — The system: animated explainer showing the three principles in action. Use whiteboard animation style.\n0:48-0:58 — Real results: screenshots of actual metrics, growth charts, customer feedback.\n0:58-0:65 — Call to action: speaker's final message. Text: "Your ${topic_low} breakthrough starts today."`,
      ],
    },
  };

  /* Twitter threads: paragraph-style, no numbering */
  const twitterThreads: Record<string, string[][]> = {
    food: [
      [
        `I recently visited a ${topic_low} spot that completely changed how I think about dining out. The experience was so different from what I'm used to that I spent the next week analyzing why. Here's what I learned about what makes a restaurant truly special.`,
        `It started with the ingredients. The owner walked me through their supply chain — every single item on the menu was sourced from within 50 miles. They knew the name of the farmer who grew their tomatoes. They could tell you which batch of olive oil was in each dish. That level of intentionality changes everything about how the food tastes.`,
        `But what really stood out was the philosophy. They weren't trying to be everything to everyone. The menu had 8 items total. Eight. And every single one was executed perfectly because the kitchen could focus their energy on mastering each dish instead of spreading themselves thin across 50 options.`,
        `The service was different too. Not the polished, scripted kind you get at fancy restaurants. Genuine human connection. The server asked what mood we were in and made recommendations based on that instead of pushing the most expensive items. Small gesture, but it made the whole evening feel personal.`,
        `The lesson for anyone in the food space: quality over quantity isn't just a cliché. It's the entire game. A limited menu executed flawlessly beats an extensive menu done averagely. Ingredients with a story beat generic supplies. Genuine hospitality beats polished scripts. The restaurants that get this right are the ones people drive across town for.`,
      ],
      [
        `Had one of the most memorable ${topic_low} experiences of my life last night and it's been on my mind all day. Not because the food was fancy or expensive — it was actually quite simple. But the thoughtfulness behind every detail was extraordinary.`,
        `The menu was handwritten on a chalkboard. Seasonal. Whatever the owner found at the market that morning became that night's special. This approach means the menu changes constantly, but it also means everything is at peak freshness. There's something beautiful about eating food that was chosen hours ago based on what was best at that moment.`,
        `I asked the chef how they manage this approach. She said it's actually easier than a fixed menu because you're working with ingredients at their best instead of trying to make week-old produce taste fresh. The constraint becomes the creative driver. Not having options forces you to be more inventive with what you have.`,
        `This completely shifted my perspective. I always assumed running a ${topic_low} business required predictability and consistency. But this place proves that adaptability and freshness can be the consistency. The menu changes but the quality never does. That's a different kind of reliability — and arguably a more meaningful one.`,
        `I'm now convinced that the future of dining isn't about more options, bigger portions, or lower prices. It's about intention, connection, and quality at every level. The restaurants that survive the next decade won't be the ones with the best marketing budgets. They'll be the ones that make people feel something through food.`,
      ],
    ],
    business: [
      [
        `Three years ago, I was running a ${topic_low} business that was barely surviving. Today it's thriving. The difference wasn't a single breakthrough moment. It was a series of small, consistent decisions that compounded over time. Here's the honest story of what changed.`,
        `The biggest shift was learning to say no. For the first two years, I said yes to every opportunity, every partnership, every feature request. The result was a scattered product, a burnt-out team, and a confused customer base. When I finally started saying no to anything that didn't align with our core mission, everything started clicking into place.`,
        `Second was customer obsession. I went from looking at dashboards to having real conversations. Every week, I jumped on calls with customers. Not to pitch them — to listen. I asked what was frustrating them, what they wished existed, what would make their lives easier. The product roadmap practically wrote itself from those conversations.`,
        `Third was transparency. I started sharing our metrics publicly — revenue, churn, customer feedback, even our failures. The response was overwhelming. Customers trusted us more. Prospects reached out because they'd been following our journey. Employees felt more invested because nothing was hidden. Transparency became our competitive advantage.`,
        `None of these changes were revolutionary on their own. But together, they transformed everything. Revenue grew 4x in 18 months. Team size stayed the same but output doubled. And I started actually enjoying the work again. If you're struggling with your ${topic_low} business right now, start with one thing: have a real conversation with a customer this week. It might change everything.`,
      ],
      [
        `I've spent the last 5 years building in the ${topic_low} space and there's one pattern I've seen repeat across dozens of successful and failed businesses. The ones that win all have something in common that has nothing to do with their product, funding, or team size. It's worth understanding because it might change how you think about building.`,
        `The winning businesses all had extremely clear positioning. Not just "we make software for X industry." But "we are specifically the best solution for THIS type of customer with THIS specific problem." The failed ones were always trying to be too many things to too many people. They diluted their message and their product until neither stood out.`,
        `Here's a concrete example. Two ${topic_low} companies launched around the same time with similar products. Company A positioned themselves as "the platform for growing businesses." Company B said "we help freelance designers get paid 3x faster." Company B grew 10x faster because their message resonated instantly with a specific audience. Being general is the fastest path to being ignored.`,
        `The second pattern: speed of iteration. The winning companies shipped constantly. Not perfectly — constantly. They put features in front of users while they were still rough and iterated based on feedback. The losers waited until everything was polished before launching. By the time they arrived, the winners had already captured the market with their imperfect but rapidly improving products.`,
        `If you're building in ${topic_low} right now, ask yourself two questions. First: can my ideal customer describe what I do in 5 words or less? If not, my positioning needs work. Second: when did I last ship something? If it's been more than two weeks, I'm moving too slow. These two metrics — positioning clarity and shipping speed — are better predictors of success than anything else I've seen.`,
      ],
    ],
  };

  /* LinkedIn per category */
  const linkedinPosts: Record<string, string[]> = {
    food: [
      `**What I Learned From a ${tc} Owner Who Built a 4.9-Star Restaurant Without Any Marketing**

Last month, I sat down with the owner of a small ${topic_low} spot that's been quietly dominating their local market. No billboards. No social media ads. No influencers. Just incredible food and genuine hospitality.

Here's what they shared that changed how I think about the restaurant industry:

**1. The menu is a philosophy, not a list.**

They have 8 items. That's it. Every dish was tested for months before making the menu. Each ingredient has a story. They can tell you which farm grew their produce and why they chose that specific supplier over cheaper alternatives.

**2. Hospitality is a system, not a feeling.**

Most restaurants hire for personality and hope service is good. This restaurant has a deliberate system. Every staff member goes through a 2-week training on their hospitality philosophy before they ever touch a table. The result? Every guest feels genuinely welcomed.

**3. Quality compounds.**

They reinvest every profit into better ingredients and better training. There's no "good enough" in their kitchen. The owner said something that stuck with me: "If you wouldn't serve it to your own family, don't serve it at all."

**The results:**
- 4.9 stars on Google (247 reviews)
- 78% of customers are repeat visitors
- Zero marketing budget in 3 years
- Consistently booked out on weekends

**The lesson for anyone in food:**

You don't need to be the cheapest, the trendiest, or the most marketed. You need to be the most intentional. Every decision should reflect your values. When you do that consistently, customers notice — and they tell everyone they know.

What's the best ${topic_low} experience you've ever had? I'd love to hear what made it special.

Drop a comment or repost if you believe quality always wins.`,
      `**The ${tc} Philosophy That's Changing How I Think About Food**

I used to think the restaurant industry was simple: make good food, serve it fast, keep prices low. After spending time with some of the most successful ${topic_low} concepts in the country, I've realized how wrong I was.

The restaurants thriving today aren't competing on price or speed. They're competing on intention.

**Here's what the best ones all do differently:**

They start with ingredients, not recipes. Most restaurants design a menu first, then find ingredients to match. The best ones do the opposite — they find incredible ingredients and design dishes around them. This sounds obvious but very few places actually do it.

They design for their team, not just their customers. Happy employees create better experiences. The best ${topic_low} spots pay above market, invest in training, and create genuine career paths for their staff. The result? Lower turnover, better service, and a culture that customers can feel the moment they walk in.

They measure what matters. Not just revenue and covers, but customer satisfaction scores, repeat visit rate, ingredient quality scores, and employee retention. What gets measured gets improved.

**The most surprising insight:**

When I asked one owner what their most important metric was, I expected "average check size" or "table turnover rate." Instead, she said "the number of returning customers who bring a new guest." Because that's how you know you're creating something people genuinely believe in.

This completely reframed how I think about success in the ${topic_low} space.

What's your take? How do you define success in your food business?`,
    ],
    business: [
      `**3 Years Building a ${tc} Business — The Honest Truth**

Three years ago, I launched a ${topic_low} business with little more than a laptop, a strong belief, and no idea what I was doing. Today, it supports a team of 12 and generates consistent revenue. The journey was nothing like I expected.

Here's what I wish someone had told me on day one:

**The first year is about survival, not growth.**

Every successful founder I know spent their first year just figuring out how to keep the lights on. The "hockey stick growth" stories you hear are the exception, not the rule. Most of us spent year one stumbling, learning, and wondering if we'd made a terrible mistake.

**Your customers will teach you more than any expert.**

In the beginning, I spent thousands on courses, consultants, and frameworks. The most valuable insights I've gained came from 30-minute phone calls with customers who were kind enough to tell me what we were getting wrong. Talk to your customers. Not once. Every week.

**Focus is a competitive advantage.**

The single best decision we made was narrowing our scope until it hurt. We stopped trying to serve everyone and focused obsessively on one type of customer with one specific problem. Our growth didn't slow down — it accelerated. Because when you're the perfect solution for someone, that someone will find you.

**Hard work is necessary but not sufficient.**

I worked 80-hour weeks for 18 months and nearly burned out. The growth didn't come from working harder — it came from working on the right things. Systems, delegation, and ruthless prioritization matter more than hustle.

**The honest truth:**

Building a ${topic_low} business is harder than anyone admits. But it's also more rewarding than I could have imagined — not because of the money, but because of the people you meet, the problems you solve, and the person you become in the process.

If you're building something, keep going. It's worth it.

What's the hardest lesson you've learned building your business? Share in the comments.`,
      `**The ${tc} Question That Changed How I Build**

I met with a founder recently who's been in the ${topic_low} space for over a decade. She's built and sold two companies and is now working on her third. I asked her what advice she'd give to her younger self starting out.

Her answer surprised me.

"Stop building what you think people want and start building what people are actually begging for."

She explained that her biggest failures came from building products based on assumptions rather than evidence. Her biggest successes came from products that customers had literally asked her to build.

**This insight changed how I approach everything.**

Before writing a line of code or designing a feature, I now ask three questions:
1. Have at least 10 people explicitly asked for this?
2. Would they pay for it today?
3. Can we deliver it in less than 4 weeks?

If the answer to any of these is no, we don't build it. This filter has saved us months of wasted effort and thousands of dollars.

**The hardest truth:**

Most of your ideas are wrong. Most features you think are important aren't. Most of what you believe about your customers is based on assumptions, not evidence. The faster you accept this, the faster you can start learning what's actually true.

**My challenge to you this week:**

Talk to three customers. Don't pitch them. Don't ask for feedback on your product. Just ask them what their biggest frustration is in their work or life right now. Listen more than you talk. The answers might surprise you.

What's one assumption about your customers that you've never validated? Drop it in the comments.`,
    ],
  };

  /* Instagram per category */
  const instagramContent: Record<string, { hooks: string[]; captions: string[]; cta: string[] }> = {
    food: {
      hooks: [
        `This ${topic_low} spot is doing something most restaurants won't. 🍴`,
        `The ${topic_low} experience that restored my faith in dining out. ✨`,
        `If you're not eating ${topic_low} like this, you're missing out.`,
      ],
      captions: [
        `Found a ${topic_low} place that reminded me why I love food.

Not because it was fancy. Because it was REAL.

The ingredients had stories. The people cared deeply. Every dish felt intentional.

Here's what I noticed:
- The menu was small but every item was perfected
- The staff knew exactly where every ingredient came from
- The owner was in the kitchen, cooking, every single night

This is what happens when passion meets purpose.

Support the places that actually care about what they serve. They're the ones keeping the food industry honest. 🙌

Save this for your next food adventure. 📌`,
        `Let's talk about ${topic_low} that actually changes how you think about eating.

Most restaurants follow a formula: decent ingredients, acceptable service, okay ambiance. Nothing wrong with that. But once you've experienced a place that operates at a completely different level of intention, it's hard to go back.

What makes the difference?
- Ingredients sourced with genuine care
- A kitchen team that's proud of every plate
- Service that feels human, not scripted
- A clear point of view about what they do and why

The best ${topic_low} experiences aren't the most expensive. They're the most thoughtful.

Find a place that cares this much. You'll taste the difference immediately.`,
      ],
      cta: [
        "Save this post for your restaurant bucket list. Tag someone you'd bring here. 🍽️",
        "Double tap if you appreciate food made with real care. Share this with a food lover. 🧡",
        "Follow for more ${topic_low} discoveries. Drop your favorite local spot in the comments. 👇",
      ],
    },
    business: {
      hooks: [
        `The ${topic_low} strategy that changed everything for my business. 🚀`,
        `Stop doing ${topic_low} this way — it's costing you. ⚡`,
        `Most ${topic_low} advice is wrong. Here's what actually works.`,
      ],
      captions: [
        `I spent years making ${topic_low} harder than it needed to be.

Courses, coaches, frameworks, tools — I tried them all. And you know what most of them had in common? They were selling complexity.

The real breakthroughs came when I stripped everything away and focused on three things:

1. Building something people actually want
2. Talking to customers every single week
3. Moving faster than I thought possible

Everything else is noise.

The businesses winning right now aren't the ones with the most funding or the biggest teams. They're the ones that execute relentlessly on a clear vision.

Save this for days when you're overcomplicating things. 📌`,
        `Here's the uncomfortable truth about ${topic_low}:

Nobody is coming to save you.

No course. No coach. No "secret framework." No magic growth hack.

The information you need is already out there. You already know enough to start. What's missing is consistent execution over a long enough time horizon.

I meet people every week who have consumed more content than they've applied. They can quote every business book but haven't launched anything. They have all the knowledge and none of the results.

Knowledge without execution is just entertainment.

Here's my challenge: pick one thing from this post and do it today. Not plan it. Not research it. Do it.

One action beats 100 intentions every single time. 🔥`,
      ],
      cta: [
        "Save this for when you need perspective. Share with a founder who needs to hear it. 🚀",
        "Drop a comment with your biggest business lesson this year. Let's learn together. 💬",
        "Follow for more ${topic_low} insights. Double tap if this hit home. 👇",
      ],
    },
  };

  // Default / General content
  const general = {
    hooks: [
      `The ${topic_low} insight that completely changed my perspective. 🧠`,
      `I spent years getting ${topic_low} wrong. Here's what I wish I'd known.`,
      `This ${topic_low} approach is different from anything you've tried before.`,
      `${tc} explained simply — no fluff, no jargon, just what matters.`,
    ],
    stories: [
      `I remember the exact moment I realized my approach to ${topic_low} was completely backward. I had been following the conventional wisdom for months, doing everything "right," and getting nowhere. Then I met someone who was doing the opposite of what everyone else was doing — and they were getting extraordinary results. That conversation completely reset my understanding of what's possible.`,
      `For a long time, I thought success with ${topic_low} was about knowing more than everyone else. I consumed every book, every course, every expert opinion I could find. The result wasn't clarity — it was confusion. The breakthrough came when I stopped trying to learn more and started applying what I already knew. Action, not information, was the missing piece.`,
      `A few years ago, I watched someone transform their ${topic_low} results by doing one thing differently. They didn't have more resources, more talent, or more time. They had more consistency. While everyone else was jumping between strategies, they stuck with one approach and kept refining it. The compound effect of that consistency was remarkable. It taught me that depth always beats breadth.`,
    ],
    needs: [
      `The real problem with ${topic_low} isn't that it's difficult — it's that most advice is recycled from people who succeeded in a completely different era. The tactics that worked five years ago are often counterproductive today. But because they're repeated by trusted voices, people keep following them and wondering why they're not getting results. The first step to real progress is unlearning what no longer serves you.`,
      `What most people miss about ${topic_low}: the barrier to entry has never been lower, but the barrier to excellence has never been higher. Anyone can start, but very few are willing to put in the consistent, focused effort required to stand out. The market rewards depth, patience, and genuine expertise — not surface-level knowledge and short-term tactics.`,
    ],
    answers: [
      `Here's what actually works. First, get incredibly clear on what you're trying to achieve and why it matters to you personally. Second, identify the smallest possible action you can take today that moves you in that direction. Third, do it again tomorrow. The people who succeed at ${topic_low} aren't the most talented — they're the ones who show up consistently and iterate based on feedback.`,
      `The framework is simple but not easy. Pick one focus area within ${topic_low} and commit to it for 90 days. No switching. No second-guessing. Just focused effort on mastering one thing. Measure your progress weekly. Adjust your approach based on what the data tells you. Share your journey publicly to build accountability and attract opportunities. That's the entire system.`,
    ],
    proofs: [
      `Here's what happened when I applied this approach: in three months, I saw more progress than I had in the previous two years combined. The numbers were clear — consistent focused effort on one thing produced 5x the results of scattered efforts across many things. I've since shared this approach with dozens of people and the pattern is always the same. Focus compounds. Distraction divides.`,
    ],
    scenes: [
      `Visual breakdown (0-60 sec):\n\n0:00-0:06 — Hook with bold statement. Speaker looks at camera, no cuts.\n0:06-0:18 — Personal story with B-roll. Authentic, behind-the-scenes footage.\n0:18-0:30 — Explain the core insight with simple visuals. Text overlays for key points.\n0:30-0:42 — Show proof with real screenshots or examples.\n0:42-0:52 — Practical steps the viewer can take immediately.\n0:52-0:60 — Closing statement and call to action.`,
    ],
    threads: [
      [
        `I've been thinking a lot about ${topic_low} lately and wanted to share some honest reflections. After spending considerable time exploring this space, I've noticed a few patterns that might be useful to others who are on a similar journey.`,
        `The first thing I've noticed is that most people approach ${topic_low} with the wrong mindset. They're looking for a shortcut, a hack, a way to get results without putting in the work. And I completely understand why — we're all busy, we all want results fast. But the people who actually succeed in this space are the ones who embrace the process, not just the outcome.`,
        `The second pattern is about information consumption. There's so much content being created about ${topic_low} that it's easy to spend all your time learning and none of your time doing. I've fallen into this trap myself. The antidote is simple: for every hour you spend consuming content about ${topic_low}, spend at least two hours applying what you've learned.`,
        `The third insight is about community. The people who make the most progress in ${topic_low} are rarely doing it alone. They're sharing their journey, asking for feedback, and learning from others who are further along. If you're trying to figure this out in isolation, you're making it much harder than it needs to be.`,
        `None of this is revolutionary advice but that's kind of the point. The fundamentals work. Consistency, application, and community — these simple principles matter more than any advanced strategy. If you're just starting out with ${topic_low}, focus on getting these basics right and the rest will follow.`,
      ],
    ],
    posts: [
      `**Reflections on ${tc} — What I've Learned So Far**

After spending significant time exploring ${topic_low}, I wanted to share some honest reflections about what I've discovered.

The most important lesson: this is a marathon, not a sprint. The people who see the best results aren't necessarily the most talented or the best resourced. They're the ones who stay consistent over a long period of time, constantly iterating and improving based on what they learn.

The second lesson: don't go it alone. Find people who are on a similar journey, share what you're learning, and ask for feedback. The insights you gain from real conversations are worth more than any book or course.

The third lesson: start before you're ready. You will never feel fully prepared. The gap between where you are and where you want to be never closes completely — and that's okay. The important thing is to start moving and adjust course as you go.

I'd love to hear from others who are exploring this space. What have you learned? What's working for you? Let's share what we know and help each other make progress.`,
    ],
    igHooks: [
      `Truth about ${topic_low} nobody tells you. 🧠`,
      `${tc} in plain English — no fluff.`,
      `The ${topic_low} insight that changed everything for me.`,
    ],
    igCaptions: [
      `Here's what I've learned about ${topic_low} after spending real time with it.

The biggest misconception is that you need to know everything before you start. You don't. You need to know enough to take the first step, and then you figure out the rest along the way.

Start where you are. Use what you have. Do what you can.

The people who make real progress aren't waiting for the perfect moment, the perfect plan, or the perfect level of preparation. They're taking imperfect action consistently.

Save this for when you need permission to start before you're ready. 📌`,
    ],
    igCta: [
      "Save this for later. Share with someone who needs to hear it. Drop a comment with your thoughts. 🚀",
      "Double tap if this resonated. Follow for more ${topic_low} insights. 👇",
    ],
  };

  const platforms_: Record<string, unknown> = {};

  if (platforms.includes("tiktok")) {
    const t = tiktokContent[cat] ?? tiktokContent["food"];
    platforms_.tiktok = {
      hook: pick(t.hooks, seed),
      script: {
        story: pick(t.stories, seed),
        need: pick(t.needs, seed + 1),
        answer: pick(t.answers, seed + 2),
        proof: pick(t.proofs, seed + 3),
      },
      sceneIdeas: pick(t.scenes, seed),
    };
  }

  if (platforms.includes("twitter")) {
    const threads = twitterThreads[cat] ?? twitterThreads["business"];
    platforms_.twitter = {
      thread: pick(threads, seed),
    };
  }

  if (platforms.includes("linkedin")) {
    const posts = linkedinPosts[cat] ?? linkedinPosts["business"];
    platforms_.linkedin = {
      post: pick(posts, seed),
    };
  }

  if (platforms.includes("instagram")) {
    const ig = instagramContent[cat] ?? instagramContent["business"];
    platforms_.instagram = {
      hook: pick(ig.hooks, seed),
      caption: pick(ig.captions, seed),
      cta: pick(ig.cta, seed + 1),
    };
  }

  const hashtag = topic.replace(/\s+/g, "");
  const hashtagsOptions = [
    [`#${hashtag}`, "#QualityFirst", "#RealTalk", "#GameChanger", "#BetterWay"],
    [`#${hashtag}`, "#FreshPerspective", "#WhatWorks", "#KeepItSimple", "#Results"],
  ];

  const visualPlans = [
    `**Visual direction:** Dark background with warm accent lighting. Open with a bold hook using large text on screen. Mid-section uses documentary-style footage with natural lighting. Data and insights appear as clean text overlays. End card features centered text with main takeaway. Music: building ambient track that supports the narrative arc.`,
    `**Visual direction:** Clean minimal aesthetic with high contrast. Split-screen comparisons for before/after segments. Use kinetic typography for key phrases. Color palette: deep background with amber and teal accents. Transitions are smooth and deliberate. End frame contains the core message and a clear next step for the viewer.`,
  ];

  const result: Record<string, unknown> = {
    platforms: platforms_,
    hashtags: pick(hashtagsOptions, seed),
    visualPlan: pick(visualPlans, seed),
  };
  return result;
}

function generateScheduledTimes(platforms: string[]): Record<string, string> {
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
    const { userPrompt, platforms } = await request.json();

    if (!userPrompt || typeof userPrompt !== "string") {
      return NextResponse.json({ error: "userPrompt is required" }, { status: 400 });
    }

    const selectedPlatforms: string[] = Array.isArray(platforms) && platforms.length > 0
      ? platforms
      : ["tiktok", "twitter"];

    const apiKey = process.env.OPENAI_API_KEY;

    if (apiKey) {
      try {
        const prompt = `Generate content for the following request. Platforms requested: ${selectedPlatforms.join(", ")}.

User request: ${userPrompt}

Remember: return ONLY valid JSON with the exact structure specified. Only include platforms that were requested.`;

        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              { role: "user", content: prompt },
            ],
            temperature: 0.7,
            max_tokens: 2000,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const content = data.choices?.[0]?.message?.content;
          if (content) {
            let parsed;
            try {
              parsed = JSON.parse(content);
              parsed.scheduledTimes = generateScheduledTimes(selectedPlatforms);
              return NextResponse.json({ result: parsed });
            } catch {
              return NextResponse.json({ result: content });
            }
          }
        }
      } catch {
        // fall through
      }
    }

    const mock = generateMockContent(userPrompt, selectedPlatforms);
    mock.scheduledTimes = generateScheduledTimes(selectedPlatforms);
    return NextResponse.json({ result: mock });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
