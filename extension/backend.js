/**
 * Resolves the active LearnNova API endpoint across production (Vercel -> Render)
 * and local development servers (Next.js proxy or FastAPI backend).
 */
window.resolveLearnnovaBackend = async function resolveLearnnovaBackend() {
  const DEFAULT_WEB_APP = "https://learnnova-taupe.vercel.app";
  const stored = await chrome.storage.local.get(["webAppUrl", "apiUrl"]);
  const savedWebApp = stored.webAppUrl ? stored.webAppUrl.replace(/\/$/, "") : "";
  const savedApi = stored.apiUrl ? stored.apiUrl.replace(/\/$/, "") : "";

  const candidates = [];
  if (savedApi) {
    const isProxy = savedApi.endsWith("/api/backend");
    const apiBase = isProxy || savedApi.endsWith("/api") ? savedApi : `${savedApi}/api`;
    candidates.push({
      webAppUrl: savedWebApp || DEFAULT_WEB_APP,
      apiUrl: apiBase,
      label: "Custom Backend",
      credentials: isProxy ? "include" : "omit",
    });
  }

  const primaryWebApp = savedWebApp || DEFAULT_WEB_APP;
  for (const [origin, label] of [
    [primaryWebApp, primaryWebApp.includes("localhost") || primaryWebApp.includes("127.0.0.1") ? "Local App" : "Production"],
    ["http://localhost:3000", "Local App"],
  ]) {
    const apiBase = `${origin}/api/backend`;
    if (!candidates.some((c) => c.apiUrl === apiBase)) {
      candidates.push({ webAppUrl: origin, apiUrl: apiBase, label, credentials: "include" });
    }
  }

  // Fallback directly to Render or local FastAPI in dev mode when proxy isn't available
  for (const [apiBase, label] of [
    ["https://learnnova-clel.onrender.com/api", "Render Backend"],
    ["http://localhost:8000/api", "Local Backend"],
  ]) {
    if (!candidates.some((c) => c.apiUrl === apiBase)) {
      candidates.push({
        webAppUrl: primaryWebApp,
        apiUrl: apiBase,
        label,
        credentials: "omit",
        requiresDevMode: true,
      });
    }
  }

  let lastError = "unreachable";
  for (const candidate of candidates) {
    const controller = new AbortController();
    const isLocal = candidate.apiUrl.includes("localhost") || candidate.apiUrl.includes("127.0.0.1");
    const timer = setTimeout(() => controller.abort(), isLocal ? 6000 : 8000);
    try {
      const res = await fetch(`${candidate.apiUrl}/health`, {
        signal: controller.signal,
        credentials: candidate.credentials,
      });
      clearTimeout(timer);
      if (res.ok) {
        const health = await res.json().catch(() => ({}));
        if (candidate.requiresDevMode && health.environment === "production") {
          lastError = `Auth proxy required (${candidate.label})`;
          continue;
        }
        return { ok: true, ...candidate, health };
      }
      lastError = `HTTP ${res.status} (${candidate.label})`;
    } catch {
      clearTimeout(timer);
    }
  }

  return {
    ok: false,
    webAppUrl: primaryWebApp,
    apiUrl: `${primaryWebApp}/api/backend`,
    credentials: "include",
    error: lastError,
  };
};
