
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getLatestBrand, generateContent } from "../services/api";

// Owner: Manohar. Purpose: render the content studio page.

const PLATFORMS = ["LinkedIn", "Instagram", "X (Twitter)", "Facebook", "YouTube"];

const CONTENT_TYPES = [
  "Carousel",
  "Short Video / Reel",
  "Text Post",
  "Single Image",
  "Thread",
  "Case Study",
];

const GOALS = [
  "Brand Awareness",
  "Lead Generation",
  "Product Launch",
  "Community Engagement",
  "Website Traffic",
];

export default function ContentStudio() {
  const [brand, setBrand] = useState(null);
  const [loadingBrand, setLoadingBrand] = useState(true);

  const [form, setForm] = useState({
    platform: "LinkedIn",
    content_type: "Carousel",
    topic: "",
    goal: "Brand Awareness",
  });

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [copiedField, setCopiedField] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBrand() {
      try {
        const data = await getLatestBrand();

        if (!active) return;

        setBrand(data);

        if (Array.isArray(data?.platforms) && data.platforms.length > 0) {
          setForm((prev) => ({ ...prev, platform: data.platforms[0] }));
        }
      } catch (err) {
        if (active) setError(err.message || "Could not load active brand.");
      } finally {
        if (active) setLoadingBrand(false);
      }
    }

    loadBrand();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();

    if (!brand?.id) {
      setError("Please set up a brand profile before generating content.");
      return;
    }

    if (!form.topic.trim()) {
      setError("Please enter a campaign topic or angle.");
      return;
    }

    setGenerating(true);
    setError("");

    try {
      const response = await generateContent({
        brand_id: brand.id,
        platform: form.platform,
        content_type: form.content_type,
        topic: form.topic.trim(),
        goal: form.goal,
      });

      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to generate content.");
    } finally {
      setGenerating(false);
    }
  };

  const copyText = async (text, fieldName) => {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      setTimeout(() => setCopiedField(""), 2000);
    } catch {
      setError("Could not copy text. Please copy it manually.");
    }
  };

  const formatHashtags = (hashtags) => {
    if (!hashtags) return "";

    if (Array.isArray(hashtags)) {
      return hashtags
        .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`))
        .join(" ");
    }

    return String(hashtags);
  };

  const fullPostText = result
    ? [result.hook, result.caption, formatHashtags(result.hashtags)]
        .filter(Boolean)
        .join("\n\n")
    : "";

  if (loadingBrand) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!brand) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">
          No Active Brand Profile Found
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          Configure your brand voice, audience, and products first so Groq AI
          and Hindsight Memory can tailor your content.
        </p>

        <Link
          to="/brand-setup"
          className="mt-5 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Go to Brand Setup
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Content Studio
          </h1>

          <p className="text-sm text-slate-600">
            Generating brand-aligned posts for{" "}
            <span className="font-semibold text-indigo-600">
              {brand.brand_name}
            </span>{" "}
            powered by Hindsight Memory &amp; Groq AI
          </p>
        </div>

        <span className="inline-flex w-fit items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200">
          Voice: {brand.brand_voice || "Default"}
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleGenerate}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Campaign Brief
          </h2>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Platform
            </label>

            <select
              name="platform"
              value={form.platform}
              onChange={handleChange}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {(brand.platforms?.length ? brand.platforms : PLATFORMS).map(
                (p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Content Format
            </label>

            <select
              name="content_type"
              value={form.content_type}
              onChange={handleChange}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {CONTENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Marketing Goal
            </label>

            <select
              name="goal"
              value={form.goal}
              onChange={handleChange}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Topic / Campaign Angle
            </label>

            <textarea
              name="topic"
              rows={4}
              value={form.topic}
              onChange={handleChange}
              placeholder="e.g., How our new automated workflow cuts onboarding time by 60% for SaaS teams..."
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={generating}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {generating ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Generating with Groq AI...
              </>
            ) : (
              "Generate Brand-Aligned Content"
            )}
          </button>
        </form>

        <div className="space-y-5 lg:col-span-7">
          {!result && !generating && (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center">
              <p className="text-base font-medium text-slate-700">
                Ready to draft your next high-performing post
              </p>

              <p className="mt-1 max-w-md text-sm text-slate-500">
                Fill in your platform, format, and topic on the left. ContentMind
                will pull winning patterns from Hindsight Memory to craft the
                hook, caption, and strategy breakdown.
              </p>
            </div>
          )}

          {generating && (
            <div className="flex min-h-[360px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm text-slate-600">
                Creating your brand-aligned content...
              </p>
            </div>
          )}

          {result && (
            <>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {form.platform}
                    </span>

                    <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                      {form.content_type}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyText(fullPostText, "full")}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    {copiedField === "full" ? "Copied Full Post!" : "Copy Full Post"}
                  </button>
                </div>

                {result.hook && (
                  <div className="mt-4 rounded-xl bg-amber-50/80 p-4 ring-1 ring-inset ring-amber-200/70">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                        Scroll-Stopping Hook
                      </span>

                      <button
                        type="button"
                        onClick={() => copyText(result.hook, "hook")}
                        className="text-xs font-medium text-amber-800 hover:underline"
                      >
                        {copiedField === "hook" ? "Copied" : "Copy"}
                      </button>
                    </div>

                    <p className="mt-1.5 text-sm font-semibold text-slate-900">
                      {result.hook}
                    </p>
                  </div>
                )}

                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Post Caption
                    </span>

                    <button
                      type="button"
                      onClick={() => copyText(result.caption, "caption")}
                      className="text-xs font-medium text-indigo-600 hover:underline"
                    >
                      {copiedField === "caption" ? "Copied" : "Copy"}
                    </button>
                  </div>

                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                    {result.caption}
                  </p>
                </div>

                {result.hashtags && (
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <p className="text-sm font-medium text-indigo-600">
                      {formatHashtags(result.hashtags)}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {result.strategy_reasoning && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      AI Strategy Reasoning
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {result.strategy_reasoning}
                    </p>
                  </div>
                )}

                {result.memory_used && (
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                      Hindsight Memory Applied
                    </h3>

                    {Array.isArray(result.memory_used) ? (
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-700">
                        {result.memory_used.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm leading-relaxed text-slate-700">
                        {String(result.memory_used)}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
