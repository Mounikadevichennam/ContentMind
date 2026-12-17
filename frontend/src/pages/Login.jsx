import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, forgotPassword, resetPassword } from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login"); // "login" | "forgot" | "reset"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("contentmind_user");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        navigate("/dashboard", { replace: true });
      } else {
        localStorage.removeItem("contentmind_user");
      }
    } catch {
      localStorage.removeItem("contentmind_user");
    }
  }, [navigate]);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setTimeout(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  function switchMode(nextMode) {
    setError("");
    setSuccess("");
    setMode(nextMode);
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data = await loginUser({ email: email.trim(), password });
      localStorage.setItem("contentmind_user", JSON.stringify(data.user));
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const cleanedEmail = email.trim();
      const data = await forgotPassword(cleanedEmail);
      setEmail(cleanedEmail);
      setOtp("");
      setNewPassword("");
      setConfirmNewPassword("");
      setResendCooldown(30);
      setSuccess(
        data.message ||
          "If an account exists with this email, a 6-digit reset code has been sent."
      );
      setMode("reset");
    } catch (err) {
      setError(err.message || "Could not send reset code. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendCode() {
    if (resendCooldown > 0) return;

    const cleanedEmail = email.trim();
    if (!cleanedEmail) {
      setError("Please enter your email address first.");
      return;
    }

    setError("");
    setSuccess("");
    setResending(true);

    try {
      const data = await forgotPassword(cleanedEmail);
      setResendCooldown(30);
      setSuccess(
        data.message || "A new 6-digit reset code has been sent to your email."
      );
    } catch (err) {
      setError(err.message || "Could not resend reset code. Please try again.");
    } finally {
      setResending(false);
    }
  }

  async function handleResetSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const cleanedOtp = otp.trim();
    if (cleanedOtp.length !== 6) {
      setError("Please enter the 6-digit reset code.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError("Passwords do not match!");
      return;
    }

    setLoading(true);
    try {
      const data = await resetPassword({
        email: email.trim(),
        otp: cleanedOtp,
        new_password: newPassword,
      });
      setOtp("");
      setNewPassword("");
      setConfirmNewPassword("");
      setPassword("");
      setResendCooldown(0);
      setMode("login");
      setSuccess(
        data.message ||
          "Password reset successfully! You can now sign in with your new password."
      );
    } catch (err) {
      setError(err.message || "Invalid or expired reset code.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-[#fffdfa] px-4 py-3.5 text-sm text-[#29283d] placeholder:text-gray-400 caret-orange-500 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100";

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
              {mode === "login" && "Welcome Back!"}
              {mode === "forgot" && "Reset Password"}
              {mode === "reset" && "Set New Password"}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {mode === "login" &&
                "Sign in to continue to your ContentMind workspace."}
              {mode === "forgot" &&
                "Enter your registered email and we'll send a 6-digit reset code."}
              {mode === "reset" &&
                "Enter the 6-digit code from your email and choose a new password."}
            </p>
          </div>

          {/* LOGIN FORM */}
          {mode === "login" && (
            <form onSubmit={handleLoginSubmit} className="mt-8 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`${inputClass} pr-16`}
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
                  onClick={() => switchMode("forgot")}
                >
                  Forgot password?
                </button>
              </div>

              {success && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  {success}
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-4 font-bold text-white shadow-lg shadow-orange-100 transition hover:-translate-y-0.5 hover:shadow-orange-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "Sign In →"}
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD FORM */}
          {mode === "forgot" && (
            <form onSubmit={handleForgotSubmit} className="mt-8 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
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
                className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-4 font-bold text-white shadow-lg shadow-orange-100 transition hover:-translate-y-0.5 hover:shadow-orange-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Sending Code..." : "Send Reset Code →"}
              </button>

              <button
                type="button"
                onClick={() => switchMode("login")}
                className="w-full text-center text-sm font-semibold text-orange-600 hover:underline"
              >
                ← Back to Sign In
              </button>
            </form>
          )}

          {/* RESET PASSWORD (OTP) FORM */}
          {mode === "reset" && (
            <form onSubmit={handleResetSubmit} className="mt-8 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-700">
                    6-Digit Reset Code
                  </label>
                  <button
                    type="button"
                    disabled={resending || loading || resendCooldown > 0}
                    onClick={handleResendCode}
                    className="text-xs font-bold text-orange-600 hover:underline disabled:opacity-50"
                  >
                    {resending
                      ? "Sending..."
                      : resendCooldown > 0
                        ? `Resend in ${resendCooldown}s`
                        : "Resend Code"}
                  </button>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="123456"
                  className={`${inputClass} text-center font-bold tracking-[6px]`}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className={`${inputClass} pr-16`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-orange-600"
                  >
                    {showNewPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Confirm New Password
                </label>
                <input
                  type={showNewPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Enter new password again"
                  className={inputClass}
                />
              </div>

              {success && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  {success}
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-4 font-bold text-white shadow-lg shadow-orange-100 transition hover:-translate-y-0.5 hover:shadow-orange-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Resetting Password..." : "Reset Password →"}
              </button>

              <button
                type="button"
                onClick={() => switchMode("login")}
                className="w-full text-center text-sm font-semibold text-orange-600 hover:underline"
              >
                ← Back to Sign In
              </button>
            </form>
          )}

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