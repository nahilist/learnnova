/**
 * Learnnova AI Chrome Extension - Popup Logic
 */

document.addEventListener("DOMContentLoaded", async () => {
  const statusBadge = document.getElementById("backend-status");
  const statusLabel = statusBadge.querySelector(".status-label");
  const pillIcon = document.getElementById("context-pill-icon");
  const pillText = document.getElementById("context-pill-text");
  const pageTitle = document.getElementById("page-title");
  const pageUrl = document.getElementById("page-url");
  const btnSidePanel = document.getElementById("btn-open-sidepanel");
  const btnSummarize = document.getElementById("btn-quick-summarize");
  const summarizeBtnText = document.getElementById("summarize-btn-text");
  const btnOpenWebApp = document.getElementById("btn-open-webapp");

  // Query Active Tab
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });

  const isYouTube =
    activeTab &&
    activeTab.url &&
    (activeTab.url.includes("youtube.com/watch") || activeTab.url.includes("youtu.be/"));

  if (activeTab) {
    pageTitle.textContent = activeTab.title || "Untitled Page";
    try {
      pageUrl.textContent = activeTab.url ? new URL(activeTab.url).hostname : "";
    } catch {
      pageUrl.textContent = "";
    }

    if (isYouTube) {
      pillIcon.textContent = "🎥";
      pillText.textContent = "YouTube Video";
      summarizeBtnText.textContent = "Summarize YouTube Video";
    } else if (activeTab.url && activeTab.url.endsWith(".pdf")) {
      pillIcon.textContent = "📑";
      pillText.textContent = "PDF Document";
      summarizeBtnText.textContent = "Summarize PDF Document";
    } else {
      pillIcon.textContent = "📄";
      pillText.textContent = "Web Article / Page";
      summarizeBtnText.textContent = "Summarize Webpage";
    }
  }

  const resolved = await window.resolveLearnnovaBackend();
  const webAppUrl = resolved.webAppUrl;

  if (resolved.ok) {
    const data = resolved.health || {};
    statusBadge.classList.add("status-online");
    statusLabel.textContent = data.primary_ai_provider ? "AI Ready" : "Online";
    statusBadge.title = `Connected via ${resolved.label} (${resolved.apiUrl}) — ${data.primary_ai_provider || "Online"}`;
  } else {
    statusBadge.classList.add("status-offline");
    statusLabel.textContent = "Offline";
    statusBadge.title = `AI Tutor offline (${resolved.error || "unreachable"} at ${resolved.apiUrl}/health).`;
  }

  // Open in Side Panel
  btnSidePanel.addEventListener("click", async () => {
    if (activeTab && chrome.sidePanel && chrome.sidePanel.open) {
      await chrome.sidePanel.open({ windowId: activeTab.windowId });
      window.close();
    }
  });

  // Quick Summarize: Store pending summarize and open Side Panel
  btnSummarize.addEventListener("click", async () => {
    if (!activeTab) return;

    await chrome.storage.local.set({
      pendingAction: {
        type: "summarize",
        url: activeTab.url,
        title: activeTab.title,
        timestamp: Date.now(),
      },
    });

    if (chrome.sidePanel && chrome.sidePanel.open) {
      await chrome.sidePanel.open({ windowId: activeTab.windowId });
      window.close();
    }
  });

  // Launch Web App
  btnOpenWebApp.addEventListener("click", async () => {
    await chrome.tabs.create({ url: `${webAppUrl}/app` });
    window.close();
  });
});

