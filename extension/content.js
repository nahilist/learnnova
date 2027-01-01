/**
 * Learnnova AI Chrome Extension - YouTube Content Script
 */

(function () {
  function tryInjectYouTubeButton() {
    if (!window.location.href.includes("watch?v=")) return;
    if (document.getElementById("learnnova-yt-btn")) return;

    // YouTube action bar containers
    const actionsBar =
      document.querySelector("#top-level-buttons-computed") ||
      document.querySelector("#actions-inner #top-level-buttons-computed") ||
      document.querySelector("ytd-watch-metadata #actions");

    if (!actionsBar) return;

    const btn = document.createElement("button");
    btn.id = "learnnova-yt-btn";
    btn.className = "learnnova-yt-btn";
    btn.title = "Summarize video with Learnnova AI";
    btn.innerHTML = `
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6.5 21V8L19.5 21V7" />
        <circle cx="23" cy="7" r="2.5" fill="currentColor" stroke="none" />
      </svg>
      <span>⚡ AI Notes</span>
    `;

    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();

      // Set pending action
      await chrome.storage.local.set({
        pendingAction: {
          type: "summarize",
          url: window.location.href,
          title: document.title,
          timestamp: Date.now(),
        },
      });

      // Request service worker to open side panel
      chrome.runtime.sendMessage({ action: "OPEN_SIDEPANEL" });
    });

    actionsBar.appendChild(btn);
  }

  // Observe navigation changes on YouTube (Single Page App)
  const observer = new MutationObserver(() => {
    tryInjectYouTubeButton();
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // Initial check
  setTimeout(tryInjectYouTubeButton, 1000);
})();

