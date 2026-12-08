(() => {
  // A page cannot change the browser's "desktop site" setting. On phones,
  // render the same document inside a landscape-sized frame instead. This
  // gives the existing desktop CSS a real landscape viewport to measure.
  if (window.top !== window.self) return;

  const isPhone = window.matchMedia("(pointer: coarse)").matches
    && Math.min(window.screen.width, window.screen.height) <= 700;
  if (!isPhone) return;

  document.documentElement.style.cssText += ";width:100%;height:100%;overflow:hidden;visibility:hidden";

  document.addEventListener("DOMContentLoaded", () => {
    const frame = document.createElement("iframe");
    frame.title = document.title || "Portafolio";
    frame.setAttribute("allow", "autoplay; fullscreen; picture-in-picture");
    frame.setAttribute("allowfullscreen", "");
    frame.src = window.location.href;
    frame.style.cssText = "position:fixed;inset:0;border:0;margin:0;padding:0;display:block;transform-origin:top left;touch-action:auto;";

    const syncViewport = () => {
      const portrait = window.matchMedia("(orientation: portrait)").matches;
      if (portrait) {
        frame.style.width = "100dvh";
        frame.style.height = "100vw";
        frame.style.transform = "rotate(90deg) translateY(-100%)";
      } else {
        frame.style.width = "100vw";
        frame.style.height = "100dvh";
        frame.style.transform = "none";
      }
    };

    document.body.style.cssText = "position:fixed;inset:0;width:100%;height:100%;margin:0;overflow:hidden;background:#e9e7e4";
    document.body.replaceChildren(frame);
    document.documentElement.style.visibility = "visible";
    syncViewport();
    window.addEventListener("resize", syncViewport, { passive: true });
    window.addEventListener("orientationchange", syncViewport, { passive: true });
    window.visualViewport?.addEventListener("resize", syncViewport, { passive: true });
  }, { once: true });
})();
