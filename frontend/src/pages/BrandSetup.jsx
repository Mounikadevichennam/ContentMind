
import { useState } from "react";
import { createBrand } from "../services/api";

const platforms = [
  "Instagram",
  "Facebook",
  "LinkedIn",
  "Twitter",
  "YouTube",
];

const goals = [
  "Brand Awareness",
  "Lead Generation",
  "Engagement",
  "Sales",
  "Community Building",
];

export default function BrandSetup() {
  const [form, setForm] = useState({
    brand_name: "",
    industry: "",
    target_audience: "",
    brand_voice: "",
    platforms: [],
    marketing_goals: [],
    products: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMultiSelect = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (
      !form.brand_name.trim() ||
      !form.industry.trim() ||
      !form.target_audience.trim() ||
      !form.brand_voice.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...form,
        brand_name: form.brand_name.trim(),
        industry: form.industry.trim(),
        target_audience: form.target_audience.trim(),
        products: form.products
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      const response = await createBrand(payload);

      setMessage(
        `Brand "${response.brand_name || form.brand_name}" saved successfully!`
      );

      setForm({
        brand_name: "",
        industry: "",
        target_audience: "",
        brand_voice: "",
        platforms: [],
        marketing_goals: [],
        products: "",
      });
    } catch (err) {
      setError(err.message || "Failed to save brand.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-300";

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-8">

      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <div className="mb-3 inline-flex rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
            CONTENTMIND AI
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Build Your Brand Profile
          </h1>

          <p className="mt-3 max-w-2xl text-slate-400">
            Teach ContentMind about your brand, audience, and
            marketing goals to generate personalized content.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-2xl sm:p-8"
        >

          {/* Brand Information */}
          <section>
            <h2 className="mb-5 text-xl font-semibold">
              01. Brand Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className={labelClass}>
                  Brand Name *
                </label>
                <input
                  name="brand_name"
                  value={form.brand_name}
                  onChange={handleChange}
                  placeholder="e.g. ContentMind"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Industry *
                </label>
                <input
                  name="industry"
                  value={form.industry}
                  onChange={handleChange}
                  placeholder="e.g. Technology, Fashion"
                  className={inputClass}
                  required
                />
              </div>

            </div>
          </section>

          <div className="border-t border-slate-800" />

          {/* Audience */}
          <section>
            <h2 className="mb-5 text-xl font-semibold">
              02. Target Audience
            </h2>

            <label className={labelClass}>
              Describe Your Ideal Customers *
            </label>

            <textarea
              name="target_audience"
              value={form.target_audience}
              onChange={handleChange}
              placeholder="Describe their age, interests, needs and preferences..."
              rows={4}
              className={inputClass}
              required
            />
          </section>

          <div className="border-t border-slate-800" />

          {/* Brand Voice */}
          <section>
            <h2 className="mb-5 text-xl font-semibold">
              03. Brand Voice
            </h2>

            <label className={labelClass}>
              How should your brand communicate? *
            </label>

            <select
              name="brand_voice"
              value={form.brand_voice}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select brand voice</option>
              <option value="Professional">Professional</option>
              <option value="Friendly">Friendly</option>
              <option value="Creative">Creative</option>
              <option value="Bold">Bold</option>
              <option value="Inspirational">Inspirational</option>
              <option value="Humorous">Humorous</option>
              <option value="Educational">Educational</option>
            </select>
          </section>

          <div className="border-t border-slate-800" />

          {/* Platforms */}
          <section>
            <h2 className="mb-2 text-xl font-semibold">
              04. Social Media Platforms
            </h2>

            <p className="mb-5 text-sm text-slate-400">
              Select the platforms where you publish content.
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

              {platforms.map((platform) => (
                <label
                  key={platform}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    form.platforms.includes(platform)
                      ? "border-violet-500 bg-violet-500/10 text-violet-300"
                      : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.platforms.includes(platform)}
                    onChange={() =>
                      handleMultiSelect("platforms", platform)
                    }
                    className="accent-violet-500"
                  />
                  <span className="text-sm font-medium">
                    {platform}
                  </span>
                </label>
              ))}

            </div>
          </section>

          <div className="border-t border-slate-800" />

          {/* Marketing Goals */}
          <section>
            <h2 className="mb-2 text-xl font-semibold">
              05. Marketing Goals
            </h2>

            <p className="mb-5 text-sm text-slate-400">
              What do you want your marketing to achieve?
            </p>

            <div className="grid gap-3 sm:grid-cols-2">

              {goals.map((goal) => (
                <label
                  key={goal}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    form.marketing_goals.includes(goal)
                      ? "border-violet-500 bg-violet-500/10 text-violet-300"
                      : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.marketing_goals.includes(goal)}
                    onChange={() =>
                      handleMultiSelect("marketing_goals", goal)
                    }
                    className="accent-violet-500"
                  />
                  <span className="text-sm font-medium">
                    {goal}
                  </span>
                </label>
              ))}

            </div>
          </section>

          <div className="border-t border-slate-800" />

          {/* Products */}
          <section>
            <h2 className="mb-5 text-xl font-semibold">
              06. Products & Services
            </h2>

            <label className={labelClass}>
              What does your brand offer?
            </label>

            <textarea
              name="products"
              value={form.products}
              onChange={handleChange}
              placeholder="e.g. AI Marketing Tools, Content Strategy, Social Media Management"
              rows={3}
              className={inputClass}
            />

            <p className="mt-2 text-xs text-slate-500">
              Separate multiple products or services with commas.
            </p>
          </section>

          {/* Notifications */}
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
              {message}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-4 font-semibold text-white shadow-lg transition hover:from-violet-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Saving Brand Profile..."
              : "Save Brand Profile →"}
          </button>

        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Powered by ContentMind AI · Groq AI · Hindsight Memory
        </p>

      </div>
    </div>
  );
}
