import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  clearAuthSession,
  hasAuthSession,
  registerUser,
  saveAuthSession,
} from "../services/api";

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (hasAuthSession()) {
      navigate("/dashboard", { replace: true });
    } else {
      clearAuthSession();
    }
  }, [navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const cleanedName = name.trim();
    const cleanedEmail = email.trim();

    if (!cleanedName) {
      setError("Full name is required.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      const data = await registerUser({
        name: cleanedName,
        email: cleanedEmail,
        password,
      });
      saveAuthSession(data.access_token, data.user);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fffaf2] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[30px] bg-white shadow-2xl md:grid-cols-2">

        <div className="hidden flex-col justify-between bg-gradient-to-br from-[#30243a] via-violet-800 to-orange-500 p-12 text-white md:flex">
          <Link to="/" className="text-2xl font-black">
            ContentMind.
          </Link>

          <div>
            <p className="mb-4 text-sm font-bold tracking-[3px] text-amber-300">
              START YOUR JOURNEY
            </p>
            <h1 className="text-5xl font-black leading-tight">
              Build Your Brand.
              <span className="block text-amber-300">Grow Your Future.</span>
            </h1>
            <p className="mt-6 leading-7 text-violet-100">
              Join ContentMind and discover a smarter way to create,
              manage and grow your marketing strategy.
            </p>
          </div>

          <p className="text-sm font-semibold text-violet-100">
            Your ideas deserve to grow.
          </p>
        </div>

        <div className="p-7 sm:p-12">
          <Link to="/" className="text-sm font-bold text-orange-600">
            ← Back to Home
          </Link>

          <div className="mt-8">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-2xl text-orange-600">
              ✦
            </div>
            <h2 className="text-3xl font-black text-[#29283d]">
              Create Account
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Start your smarter marketing journey today.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Full Name
              </label>
              <input
                type="text"
                autoComplete="name"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-gray-200 bg-[#fffdfa] px-4 py-3 text-sm text-[#29283d] placeholder:text-gray-400 caret-orange-500 outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                autoComplete="email"
                required
                maxLength={255}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-gray-200 bg-[#fffdfa] px-4 py-3 text-sm text-[#29283d] placeholder:text-gray-400 caret-orange-500 outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Password
              </label>
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={256}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-gray-200 bg-[#fffdfa] px-4 py-3 text-sm text-[#29283d] placeholder:text-gray-400 caret-orange-500 outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Confirm Password
              </label>
              <input
                type="password"
                autoComplete="new-password"
                required
                maxLength={256}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Enter your password again"
                className="w-full rounded-xl border border-gray-200 bg-[#fffdfa] px-4 py-3 text-sm text-[#29283d] placeholder:text-gray-400 caret-orange-500 outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-4 font-bold text-white shadow-lg shadow-orange-100 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create My Account →"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link to="/login" className="font-bold text-orange-600 hover:underline">
              Sign In
            </Link>
          </p>

          <p className="mt-7 text-center text-xs text-gray-400">
            © 2026 ContentMind. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}