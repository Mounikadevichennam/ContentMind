
 // Owner: Manohar. Purpose: render the memory center page.

const memoryData = {
  summary:
    "Your brand performs best with educational, engaging content that solves audience problems. Short-form videos and practical tips are strong content opportunities.",

  topFormats: [
    { name: "Short-form videos", detail: "Strong engagement potential" },
    { name: "Educational carousels", detail: "Good for explaining ideas" },
    { name: "Practical tips", detail: "Useful and easy to share" },
  ],

  flopPatterns: [
    "Overly promotional content",
    "Long captions without a clear hook",
    "Posts without a clear call to action",
  ],

  audiencePreferences: [
    "Actionable advice",
    "Simple explanations",
    "Relatable examples",
    "Visually engaging content",
  ],

  contentGaps: [
    "Step-by-step tutorials",
    "Frequently asked questions",
    "Behind-the-scenes content",
    "Customer success stories",
  ],
};

function InsightCard({ title, items, color }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">
      <h3 className="mb-4 text-lg font-semibold text-white">{title}</h3>

      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-xl bg-slate-800/80 p-3 text-sm text-slate-300"
          >
            <span className={`mr-2 ${color}`}>●</span>
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MemoryCenter() {
  return (
    <section className="min-h-screen bg-slate-950 p-6 text-white md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-violet-400">
            AI MEMORY & LEARNING
          </p>

          <h1 className="text-3xl font-bold md:text-4xl">
            Memory Center
          </h1>

          <p className="mt-2 text-slate-400">
            Review the insights and context your agent remembers.
          </p>
        </div>

        <div className="mb-6 rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-950/60 to-slate-900 p-6">
          <h2 className="mb-3 text-lg font-semibold text-violet-300">
            AI Memory Summary
          </h2>

          <p className="leading-7 text-slate-300">
            {memoryData.summary}
          </p>

          <p className="mt-4 text-xs text-slate-500">
            Sample insight — backend memory data is not connected yet.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <InsightCard
            title="🏆 Top Performing Formats"
            items={memoryData.topFormats.map(
              (item) => `${item.name} — ${item.detail}`
            )}
            color="text-emerald-400"
          />

          <InsightCard
            title="📉 Flop Patterns"
            items={memoryData.flopPatterns}
            color="text-rose-400"
          />

          <InsightCard
            title="👥 Audience Preferences"
            items={memoryData.audiencePreferences}
            color="text-sky-400"
          />

          <InsightCard
            title="💡 Content Gaps"
            items={memoryData.contentGaps}
            color="text-amber-400"
          />
        </div>
      </div>
    </section>
  );
}
