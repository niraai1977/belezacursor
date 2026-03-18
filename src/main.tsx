import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const WEB_CACHE_RESET_KEY = "web-cache-reset-v1";

async function forceFreshWebBuild() {
  // Keep PWA installed mode untouched; only hard-refresh regular browser tabs.
  const isStandalone = (() => {
    try {
      return window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone === true;
    } catch {
      return false;
    }
  })();

  if (isStandalone) return;

  try {
    if (sessionStorage.getItem(WEB_CACHE_RESET_KEY) === "1") return;

    if (!("serviceWorker" in navigator)) return;
    const registrations = await navigator.serviceWorker.getRegistrations();
    if (registrations.length === 0) return;

    sessionStorage.setItem(WEB_CACHE_RESET_KEY, "1");

    await Promise.all(registrations.map((registration) => registration.unregister()));

    if ("caches" in window) {
      const cacheKeys = await caches.keys();
      await Promise.all(cacheKeys.map((key) => caches.delete(key)));
    }

    window.location.reload();
  } catch (error) {
    console.warn("Cache reset failed:", error);
  }
}

// Restore saved font size
try {
  const savedFontSize = localStorage.getItem('app-font-size');
  if (savedFontSize) {
    document.documentElement.style.fontSize = savedFontSize;
  }
} catch {
  // Ignore storage access errors (e.g. restricted contexts)
}

void forceFreshWebBuild();

createRoot(document.getElementById("root")!).render(<App />);
