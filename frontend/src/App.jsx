// Owner: Manohar. Purpose: compose the ContentMind UI and page navigation.
import { useState } from "react";
import BrandSetup from "./pages/BrandSetup.jsx";
import ContentStudio from "./pages/ContentStudio.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import MemoryCenter from "./pages/MemoryCenter.jsx";

const pages = {
  Dashboard,
  "Brand Setup": BrandSetup,
  "Content Studio": ContentStudio,
  "Memory Center": MemoryCenter,
};

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const Page = pages[activePage];

  return (
    <main>
      <header>
        <h1>ContentMind</h1>
        <nav aria-label="Main navigation">
          {Object.keys(pages).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setActivePage(page)}
              aria-current={activePage === page ? "page" : undefined}
            >
              {page}
            </button>
          ))}
        </nav>
      </header>
      <Page />
    </main>
  );
}
