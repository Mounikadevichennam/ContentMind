// Owner: Manohar. Purpose: compose the ContentMind UI and page navigation.

import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  useNavigate,
  Navigate,
} from "react-router-dom";

import BrandSetup from "./pages/BrandSetup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import MemoryCenter from "./pages/MemoryCenter.jsx";
import ContentStudio from "./pages/ContentStudio.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

import "./App.css";


// ==========================================
// AUTH HELPER
// ==========================================

function isAuthenticated() {
  try {
    const raw = localStorage.getItem("contentmind_user");
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(parsed && typeof parsed === "object");
  } catch {
    localStorage.removeItem("contentmind_user");
    return false;
  }
}

function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}


// ==========================================
// LANDING PAGE
// ==========================================

function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const loggedIn = isAuthenticated();

  return (
    <div className="min-h-screen overflow-hidden bg-[#f8f7f3] text-[#171717]">

      {/* NAVBAR */}
      <header className="relative z-20 mx-auto max-w-[1440px] px-6 py-6 md:px-12 lg:px-16">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ed683c] text-xl font-black text-white">
              C
            </div>

            <span className="text-2xl font-extrabold tracking-tight">
              Content<span className="text-[#ed683c]">Mind.</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-9 text-sm font-semibold text-gray-600 md:flex">
            <a href="#home" className="text-[#ed683c]">Home</a>
            <a href="#features" className="transition hover:text-[#ed683c]">Features</a>
            <a href="#about" className="transition hover:text-[#ed683c]">About</a>
            <a href="#how-it-works" className="transition hover:text-[#ed683c]">How It Works</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate(loggedIn ? "/dashboard" : "/login")}
              className="hidden rounded-full px-5 py-3 text-sm font-bold text-gray-700 transition hover:text-[#ed683c] sm:inline-block"
            >
              {loggedIn ? "Dashboard" : "Login"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/register")}
              className="hidden rounded-full bg-[#ed683c] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-1 hover:bg-[#d9542c] sm:inline-block"
            >
              Get Started →
            </button>

            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-lg font-bold text-gray-700 md:hidden"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="mt-4 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 text-sm font-semibold text-gray-700 shadow-lg md:hidden">
            <a href="#home" onClick={() => setMobileMenuOpen(false)} className="text-[#ed683c]">Home</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)}>About</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
            <div className="mt-2 flex gap-2 border-t border-gray-100 pt-3 sm:hidden">
              <button
                type="button"
                onClick={() => navigate(loggedIn ? "/dashboard" : "/login")}
                className="flex-1 rounded-full border border-gray-200 px-4 py-2.5 text-center font-bold text-gray-700"
              >
                {loggedIn ? "Dashboard" : "Login"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="flex-1 rounded-full bg-[#ed683c] px-4 py-2.5 text-center font-bold text-white"
              >
                Get Started
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* HERO */}
      <main id="home" className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">

        <section className="relative grid min-h-[680px] items-center gap-8 py-12 lg:grid-cols-2 lg:py-16">

          {/* LEFT CONTENT */}
          <div className="relative z-10">

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-xs font-bold tracking-wide text-gray-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#ed683c]" />
              AI-POWERED MARKETING STUDIO
            </div>

            <h1 className="max-w-2xl text-5xl font-black leading-[1.08] tracking-[-2px] sm:text-6xl lg:text-[76px]">
              Turn Ideas Into
              <span className="block text-[#ed683c]">
                Content That
              </span>
              Converts.
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-gray-500 md:text-lg">
              Your AI-powered marketing strategist. Build your brand,
              understand your audience, and create content that drives
              meaningful growth.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">

              <button
                type="button"
                onClick={() => navigate("/register")}
                className="rounded-full bg-[#ed683c] px-8 py-4 font-bold text-white shadow-xl shadow-orange-200 transition hover:-translate-y-1 hover:bg-[#d9542c]"
              >
                Start Creating <span className="ml-3">→</span>
              </button>

              <a
                href="#features"
                className="rounded-full border border-gray-300 bg-white px-8 py-4 font-bold transition hover:border-[#ed683c] hover:text-[#ed683c]"
              >
                Explore Features
              </a>

            </div>

            {/* STATS */}
            <div className="mt-14 grid max-w-xl grid-cols-3 gap-4 border-t border-gray-200 pt-7">

              <div>
                <p className="text-3xl font-black">AI</p>
                <p className="mt-1 text-xs text-gray-500">Smart Strategy</p>
              </div>

              <div>
                <p className="text-3xl font-black">24/7</p>
                <p className="mt-1 text-xs text-gray-500">AI Assistance</p>
              </div>

              <div>
                <p className="text-3xl font-black">∞</p>
                <p className="mt-1 text-xs text-gray-500">Content Ideas</p>
              </div>

            </div>
          </div>

          {/* RIGHT VISUAL */}
          <div className="relative mx-auto flex w-full max-w-[580px] flex-col items-center justify-center lg:min-h-[600px]">

            <div className="relative flex h-[370px] w-full items-center justify-center sm:h-[490px] lg:h-[600px]">

              <div className="absolute h-[320px] w-[320px] rounded-full bg-[#f8d5c4] blur-3xl sm:h-[390px] sm:w-[390px] md:h-[480px] md:w-[480px]" />

              <div className="absolute h-[320px] w-[320px] rounded-full border border-[#ed683c]/30 sm:h-[390px] sm:w-[390px] md:h-[490px] md:w-[490px]" />

              <div className="absolute h-[260px] w-[260px] rounded-full border border-[#ed683c]/30 sm:h-[310px] sm:w-[310px] md:h-[390px] md:w-[390px]" />

              {/* Main AI artwork */}
              <div className="relative flex h-[330px] w-[270px] items-center justify-center overflow-hidden rounded-[48%_48%_35%_35%] border border-white/70 bg-gradient-to-br from-[#18212b] via-[#35404b] to-[#0d1119] shadow-2xl md:h-[440px] md:w-[350px]">

                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,#f18a58_0%,transparent_42%)] opacity-80" />

                <div className="absolute left-[-20%] top-[25%] h-20 w-[140%] rotate-[-15deg] rounded-full border-[9px] border-[#ed683c] shadow-[0_0_35px_#ed683c]" />

                <div className="absolute bottom-[-25%] h-[75%] w-[90%] rounded-t-[50%] bg-gradient-to-br from-[#53616e] to-[#111821]" />

                <div className="absolute top-[23%] h-[48%] w-[64%] rounded-[48%] bg-gradient-to-br from-[#d8b39b] via-[#8c746b] to-[#29313a] shadow-2xl">

                  <div className="absolute left-[15%] top-[42%] h-3 w-8 rounded-full bg-[#171b20]" />
                  <div className="absolute right-[15%] top-[42%] h-3 w-8 rounded-full bg-[#171b20]" />
                  <div className="absolute bottom-[17%] left-[35%] h-1 w-[30%] rounded-full bg-[#302421]" />

                </div>

                <div className="absolute right-[-3%] top-[10%] flex h-[85%] w-[28%] flex-col justify-around">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-12 rounded-full border border-white/20 bg-gradient-to-r from-[#303d49] to-[#10151d] shadow-lg"
                    />
                  ))}
                </div>

                <div className="absolute bottom-8 left-0 right-0 text-center text-xs font-bold tracking-[5px] text-[#ff9a69]">
                  THINK · CREATE · GROW
                </div>

              </div>
            </div>

            {/* Cards: stacked cleanly on mobile, floating on sm+ */}
            <div className="mt-6 grid w-full gap-3 sm:mt-0 sm:contents">
              {/* Floating card 1 */}
              <div className="rounded-2xl border border-white bg-white/90 p-4 shadow-xl backdrop-blur sm:absolute sm:left-0 sm:top-[15%] sm:w-44 md:w-48">
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-xl">✦</span>
                  <span className="text-sm font-bold">AI Strategy</span>
                </div>
                <p className="text-xs leading-5 text-gray-500">
                  Turn your ideas into smarter marketing strategies.
                </p>
              </div>

              {/* Floating card 2 */}
              <div className="rounded-2xl border border-white bg-white/90 p-4 shadow-xl backdrop-blur sm:absolute sm:right-0 sm:top-[43%] sm:w-44 md:w-48">
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-xl">✎</span>
                  <span className="text-sm font-bold">Content Studio</span>
                </div>
                <p className="text-xs leading-5 text-gray-500">
                  Create engaging content for every platform.
                </p>
              </div>

              {/* Floating card 3 */}
              <div className="rounded-2xl border border-white bg-white/90 p-4 shadow-xl backdrop-blur sm:absolute sm:bottom-[8%] sm:left-[4%] sm:w-44 md:w-48">
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-xl">↗</span>
                  <span className="text-sm font-bold">Smart Growth</span>
                </div>
                <p className="text-xs leading-5 text-gray-500">
                  Learn from your audience and improve results.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="border-t border-gray-200 py-24">

          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold tracking-[3px] text-[#ed683c]">
              WHAT WE OFFER
            </p>
            <h2 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">
              Everything Your Brand Needs.
            </h2>
            <p className="mt-5 leading-7 text-gray-500">
              One intelligent workspace to plan, create, analyze,
              and grow your digital presence.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">

            {[
              {
                icon: "✦",
                title: "AI Content Generation",
                text: "Create captions, hooks, hashtags, and marketing ideas tailored to your brand.",
              },
              {
                icon: "◈",
                title: "Smart Brand Memory",
                text: "Learn from audience preferences, successful content, and previous campaigns.",
              },
              {
                icon: "↗",
                title: "Marketing Analytics",
                text: "Understand performance and discover opportunities to improve your strategy.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-3xl border border-gray-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0e9] text-2xl font-bold text-[#ed683c]">
                  {feature.icon}
                </div>
                <h3 className="mt-6 text-xl font-extrabold">
                  {feature.title}
                </h3>
                <p className="mt-4 leading-7 text-gray-500">
                  {feature.text}
                </p>
              </div>
            ))}

          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="grid items-center gap-12 rounded-[36px] bg-[#171c25] p-8 text-white md:p-16 lg:grid-cols-2">

          <div>
            <p className="text-sm font-bold tracking-[3px] text-[#ff9569]">
              MEET YOUR AI MARKETING PARTNER
            </p>
            <h2 className="mt-5 text-4xl font-black leading-tight md:text-5xl">
              Less Guesswork.
              <span className="block text-[#ff9569]">More Growth.</span>
            </h2>
          </div>

          <div>
            <p className="leading-8 text-gray-300">
              ContentMind brings your brand strategy, content creation,
              and audience insights into one intelligent workspace.
              Create with purpose and make better marketing decisions.
            </p>
            <button
              type="button"
              onClick={() => navigate(loggedIn ? "/dashboard" : "/login")}
              className="mt-7 rounded-full bg-[#ed683c] px-7 py-3 font-bold text-white transition hover:bg-[#d9542c]"
            >
              Explore Dashboard →
            </button>
          </div>

        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="py-24">

          <div className="text-center">
            <p className="text-sm font-bold tracking-[3px] text-[#ed683c]">
              SIMPLE WORKFLOW
            </p>
            <h2 className="mt-4 text-4xl font-black">
              Your Growth Starts Here.
            </h2>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">

            {[
              ["01", "Set Up Your Brand", "Tell ContentMind about your business, audience, and brand voice."],
              ["02", "Create Your Content", "Generate creative marketing content with AI-powered assistance."],
              ["03", "Learn & Grow", "Use performance insights and brand memory to improve your strategy."],
            ].map(([number, title, description]) => (
              <div key={number} className="border-t-2 border-[#ed683c] pt-6">
                <span className="text-4xl font-black text-[#ed683c]">
                  {number}
                </span>
                <h3 className="mt-5 text-xl font-extrabold">{title}</h3>
                <p className="mt-3 leading-7 text-gray-500">{description}</p>
              </div>
            ))}

          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mb-20 rounded-[32px] bg-[#ed683c] px-7 py-16 text-center text-white md:px-16">
          <h2 className="text-4xl font-black md:text-5xl">
            Ready to Create Something Great?
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-white/85">
            Start building your brand strategy with your AI marketing partner.
          </p>
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="mt-8 rounded-full bg-white px-8 py-4 font-bold text-[#ed683c] shadow-lg transition hover:-translate-y-1"
          >
            Get Started Now →
          </button>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-gray-200 px-6 py-8">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 text-sm text-gray-500 md:flex-row md:px-10">
          <span className="font-extrabold text-gray-900">
            Content<span className="text-[#ed683c]">Mind.</span>
          </span>
          <p>© 2026 ContentMind. Intelligent Marketing Strategy.</p>
          <a href="#home" className="hover:text-[#ed683c]">Back to top ↑</a>
        </div>
      </footer>

    </div>
  );
}

// ==========================================
// APPLICATION NAVIGATION
// ==========================================

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/brand-setup", label: "Brand Setup" },
  { to: "/memory", label: "Memory Center" },
  { to: "/studio", label: "Content Studio" },
];

// ==========================================
// APPLICATION LAYOUT
// ==========================================

function AppLayout({ children }) {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("contentmind_user");
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">

          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 font-black text-white">
              C
            </span>
            <span className="text-lg font-extrabold">
              Content<span className="text-orange-400">Mind.</span>
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-full px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-orange-500/15 text-orange-400"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            Logout
          </button>

        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>

    </div>
  );
}

// ==========================================
// MAIN APP ROUTES
// ==========================================

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC PAGES */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* PROTECTED APPLICATION PAGES */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AppLayout><Dashboard /></AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/brand-setup"
          element={
            <ProtectedRoute>
              <AppLayout><BrandSetup /></AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/memory"
          element={
            <ProtectedRoute>
              <AppLayout><MemoryCenter /></AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/studio"
          element={
            <ProtectedRoute>
              <AppLayout><ContentStudio /></AppLayout>
            </ProtectedRoute>
          }
        />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;