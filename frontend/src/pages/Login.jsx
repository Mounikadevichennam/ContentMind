
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    alert("Login UI is ready. Backend authentication needs to be connected.");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fffaf2] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[30px] bg-white shadow-2xl md:grid-cols-2">

        <div className="hidden flex-col justify-between bg-gradient-to-br from-orange-400 via-amber-400 to-yellow-300 p-12 text-[#30243a] md:flex">
          <Link to="/" className="text-2xl font-black">
            ContentMind.
          </Link>

          <div>
            <p className="mb-4 text-sm font-bold tracking-[3px]">
              YOUR AI MARKETING PARTNER
            </p>
            <h1 className="text-5xl font-black leading-tight">
              Welcome Back.
              <span className="block">Let's Grow.</span>
            </h1>
            <p className="mt-6 leading-7 text-[#493b43]">
              Your ideas, your strategy, your growth.
              Continue building something brilliant with ContentMind.
            </p>
          </div>

          <p className="text-sm font-semibold">Plan · Create · Analyze · Grow</p>
        </div>

        <div className="p-7 sm:p-12">
          <Link to="/" className="text-sm font-bold text-orange-600">
            ← Back to Home
          </Link>

          <div className="mt-10">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-2xl text-orange-600">
              ✦
            </div>
            <h2 className="text-3xl font-black text-[#29283d]">
              Welcome Back!
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Sign in to continue to your ContentMind workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-gray-200 bg-[#fffdfa] px-4 py-3.5 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-gray-200 bg-[#fffdfa] px-4 py-3.5 pr-16 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-orange-600"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                className="text-sm font-semibold text-orange-600 hover:text-orange-700"
                onClick={() => alert("Password reset will be available after backend authentication is connected.")}
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-4 font-bold text-white shadow-lg shadow-orange-100 transition hover:-translate-y-0.5 hover:shadow-orange-200"
            >
              Sign In →
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link to="/register" className="font-bold text-orange-600 hover:underline">
              Create Account
            </Link>
          </p>

          <p className="mt-8 text-center text-xs text-gray-400">
            © 2026 ContentMind. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}

