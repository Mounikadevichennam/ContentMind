
import { useState } from "react";

const stats = [
  {
    title: "Total Impressions",
    value: "128.5K",
    change: "+18.2%",
    icon: "👁️",
  },
  {
    title: "Engagement Rate",
    value: "6.84%",
    change: "+12.5%",
    icon: "💬",
  },
  {
    title: "Total Likes",
    value: "24.8K",
    change: "+8.4%",
    icon: "❤️",
  },
  {
    title: "Published Posts",
    value: "156",
    change: "+24 this month",
    icon: "📝",
  },
];

const campaigns = [
  {
    name: "Summer Product Launch",
    platform: "Instagram",
    impressions: "32.4K",
    engagement: "8.6%",
    status: "Successful",
  },
  {
    name: "Brand Awareness Campaign",
    platform: "LinkedIn",
    impressions: "24.8K",
    engagement: "6.2%",
    status: "Successful",
  },
  {
    name: "Weekly Product Update",
    platform: "Facebook",
    impressions: "12.5K",
    engagement: "3.1%",
    status: "Average",
  },
  {
    name: "Customer Stories",
    platform: "Instagram",
    impressions: "18.2K",
    engagement: "7.4%",
    status: "Successful",
  },
];

export default function Dashboard() {
  const [period, setPeriod] = useState("Last 30 days");

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-8">

      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-violet-400">
              CONTENTMIND AI / OVERVIEW
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Marketing Dashboard
            </h1>

            <p className="mt-2 text-slate-400">
              Track performance and discover smarter content strategies.
            </p>
          </div>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none"
          >
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>Last 90 days</option>
          </select>
        </div>

        {/* Stats */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-violet-500/50"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">
                  {stat.title}
                </p>

                <span className="text-2xl">{stat.icon}</span>
              </div>

              <h2 className="mt-5 text-3xl font-bold">
                {stat.value}
              </h2>

              <p className="mt-2 text-sm text-emerald-400">
                {stat.change}
              </p>
            </div>
          ))}
        </div>

        {/* Performance Section */}
        <div className="grid gap-6 lg:grid-cols-3">

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">
                  Performance Overview
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Sample campaign performance data
                </p>
              </div>

              <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-xs text-violet-300">
                {period}
              </span>
            </div>

            <div className="mt-8 flex h-56 items-end justify-around gap-3 border-b border-slate-700 pb-2">
              {[45, 65, 50, 80, 60, 95, 72, 88, 100, 75, 90, 110].map(
                (height, index) => (
                  <div
                    key={index}
                    className="flex h-full flex-1 items-end"
                  >
                    <div
                      style={{ height: `${height / 1.2}%` }}
                      className="w-full rounded-t-md bg-gradient-to-t from-violet-700 to-indigo-400 transition hover:from-violet-400"
                    />
                  </div>
                )
              )}
            </div>

            <div className="mt-3 flex justify-between text-xs text-slate-500">
              <span>Week 1</span>
              <span>Week 2</span>
              <span>Week 3</span>
              <span>Week 4</span>
            </div>

          </div>

          {/* AI Insights */}
          <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/60 to-slate-900 p-6">

            <div className="flex items-center gap-3">
              <span className="text-2xl">✨</span>
              <h2 className="text-xl font-semibold">
                AI Insights
              </h2>
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-300">
              Your sample performance data suggests that visual
              content and customer stories are strong formats
              worth exploring.
            </p>

            <div className="mt-5 rounded-xl border border-violet-500/20 bg-slate-900/60 p-4">
              <p className="text-sm font-semibold text-violet-300">
                Suggested Strategy
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Experiment with educational reels and customer
                success stories to improve audience engagement.
              </p>
            </div>

            <p className="mt-5 text-xs text-slate-500">
              Demo insight · Not generated from live campaign data
            </p>
          </div>

        </div>

        {/* Campaign Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

          <div className="border-b border-slate-800 p-6">
            <h2 className="text-xl font-semibold">
              Recent Campaigns
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Review your latest marketing activities.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">

              <thead className="bg-slate-950 text-slate-400">
                <tr>
                  <th className="p-4">Campaign</th>
                  <th className="p-4">Platform</th>
                  <th className="p-4">Impressions</th>
                  <th className="p-4">Engagement</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {campaigns.map((campaign) => (
                  <tr
                    key={campaign.name}
                    className="border-t border-slate-800 hover:bg-slate-800/40"
                  >
                    <td className="p-4 font-medium">
                      {campaign.name}
                    </td>

                    <td className="p-4 text-slate-400">
                      {campaign.platform}
                    </td>

                    <td className="p-4 text-slate-300">
                      {campaign.impressions}
                    </td>

                    <td className="p-4 text-slate-300">
                      {campaign.engagement}
                    </td>

                    <td className="p-4">
                      <span className={`rounded-full px-3 py-1 text-xs ${
                        campaign.status === "Successful"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}>
                        {campaign.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>

        </div>

        {/* Footer */}
        <p className="pb-5 text-center text-xs text-slate-600">
          ContentMind AI · Intelligent Marketing Strategy
        </p>

      </div>
    </div>
  );
}
