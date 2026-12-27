/** Pauses an auto-playing video when scrolled offscreen and resumes it when visible. */
export function observeVideoInViewport(video: HTMLVideoElement): () => void {
  if (typeof IntersectionObserver === "undefined") {
    return () => {};
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    },
    { threshold: 0.05 },
  );

  observer.observe(video);
  return () => observer.disconnect();
}
