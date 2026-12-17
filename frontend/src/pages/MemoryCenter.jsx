import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getLatestBrand, getMemoryInsights } from "../services/api";

// Owner: Manohar. Purpose: render the live memory center page.

function InsightCard({ title, items, color, emptyText }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">
      <h3 className="mb-4 text-lg font-semibold text-white">{title}</h3>

      {items.length > 0 ? (
        <div className="space-y-3">
          {items.map((item, index) => (
            <div
              key={index}
              className="rounded-xl bg-slate-800/80 p-3 text-sm text-slate-300"
            >
              <span className={`mr-2 ${color}`}>•</span>
              {item}
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl bg-slate-800/50 p-3 text-sm text-slate-400">
          {emptyText}
        </p>
      )}
    </div>
  );
}

export default function MemoryCenter() {
  const [brand, setBrand] = useState(null);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMemoryData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const latestBrand = await getLatestBrand();
      setBrand(latestBrand);

      const data = await getMemoryInsights(latestBrand.id);
      setInsights(data);
    } catch (err) {
      setError(err.message || "Could not load memory insights.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMemoryData();
  }, [loadMemoryData]);

  return (
    <section className="min-h-screen bg-slate-950 p-6 text-white md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-violet-400">
              AI MEMORY &amp; LEARNING
            </p>

            <h1 className="text-3xl font-bold md:text-4xl">Memory Center</h1>

            <p className="mt-2 text-slate-400">
              {brand
                ? `Live insights and context remembered for ${brand.brand_name}.`
                : "Review the insights and context your agent remembers."}
            </p>
          </div>

          <button
            type="button"
            onClick={loadMemoryData}
            disabled={loading}
            className="rounded-xl border border-violet-500/40 bg-violet-600/20 px-4 py-2 text-sm font-semibold text-violet-200 transition hover:bg-violet-600/30 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh Insights"}
          </button>
        </div>

        {loading && (
          <div className="rounded-2xl border border-white/10 bg-slate-900 p-8 text-center text-slate-300">
            Loading live memory insights...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-950/30 p-6 text-rose-200">
            <p className="font-semibold">Unable to load memory insights</p>
            <p className="mt-1 text-sm text-rose-300">{error}</p>
            <Link
              to="/brand-setup"
              className="mt-4 inline-block rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
            >
              Go to Brand Setup →
            </Link>
          </div>
        )}

        {!loading && !error && insights && (
          <>
            <div className="mb-6 rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-950/60 to-slate-900 p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-violet-300">
                  AI Memory Summary
                </h2>
                <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-medium text-violet-200">
                  {insights.campaigns_analyzed ?? 0} campaigns analyzed
                </span>
              </div>

              <p className="leading-7 text-slate-300">
                {insights.summary || "No summary available yet."}
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <InsightCard
                title="🏆 Top Performing Formats"
                items={insights.top_formats || []}
                color="text-emerald-400"
                emptyText="No top formats yet — upload past campaigns CSV to detect winners."
              />

              <InsightCard
                title="📉 Flop Patterns"
                items={insights.flop_patterns || []}
                color="text-rose-400"
                emptyText="No underperforming patterns detected yet."
              />

              <InsightCard
                title="👥 Audience Preferences"
                items={insights.audience_preferences || []}
                color="text-sky-400"
                emptyText="No audience feedback patterns found yet."
              />

              <InsightCard
                title="💡 Content Gaps"
                items={insights.content_gaps || []}
                color="text-amber-400"
                emptyText="No content gaps identified yet."
              />
            </div>

            {Array.isArray(insights.recent_memories) &&
              insights.recent_memories.length > 0 && (
                <div className="mt-6 rounded-2xl border border-white/10 bg-slate-900 p-6">
                  <h3 className="mb-4 text-lg font-semibold text-white">
                    🧠 Recalled Hindsight Memories
                  </h3>
                  <div className="space-y-3">
                    {insights.recent_memories.map((mem, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-slate-800/80 p-3 text-sm text-slate-300"
                      >
                        <p>{mem.content}</p>
                        {(mem.metadata?.platform || mem.metadata?.outcome) && (
                          <p className="mt-1 text-xs text-slate-400">
                            {[mem.metadata?.platform, mem.metadata?.outcome]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </>
        )}
      </div>
    </section>
  );
}