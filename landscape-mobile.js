(() => {
  // A page cannot change the browser's "desktop site" setting. On phones,
  // render the same document inside a landscape-sized frame instead. This
  // gives the existing desktop CSS a real landscape viewport to measure.
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  // Desktop-site mode can give the page a desktop UA and a wider CSS screen.
  // Keep a generous physical-screen cutoff so touch phones are still found.
  const smallScreen = Math.min(window.screen.width, window.screen.height) <= 1024;
  const mobileUserAgent = /Android|iPhone|iPod|Mobile|Windows Phone/i.test(navigator.userAgent)
    || navigator.userAgentData?.mobile === true;

  if (window.top !== window.self) {
    const frame = window.frameElement;
    const viewportMeta = document.querySelector('meta[name="viewport"]');
    const syncEmbeddedViewport = () => {
      if (!frame || !viewportMeta) return;
      const width = Math.round(frame.getBoundingClientRect().width);
      if (width > 0) {
        viewportMeta.content = `width=${width}, initial-scale=1, viewport-fit=cover`;
      }
    };
    syncEmbeddedViewport();
    window.addEventListener("resize", syncEmbeddedViewport, { passive: true });
    window.addEventListener("orientationchange", syncEmbeddedViewport, { passive: true });
    if (coarsePointer) installRotatedTouchNavigation();
    return;
  }

  const isPhone = coarsePointer && (smallScreen || mobileUserAgent);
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

  function installRotatedTouchNavigation() {
    const scrollSelectors = [".content-window", ".detail-window"];
    const ignoredTargets = [
      "a", "button", "input", "textarea", "select", "summary", "video",
      "[contenteditable='true']", "[role='slider']", "[data-scroll-native]",
      ".navigation", ".project-media-lightbox",
    ].join(", ");
    let gesture = null;
    let suppressClickUntil = 0;

    const findScrollViewport = (target) => {
      if (!(target instanceof Element) || target.closest(ignoredTargets)) return null;
      return target.closest(scrollSelectors.join(", "))
        || document.querySelector(scrollSelectors.join(", "));
    };

    document.addEventListener("touchstart", (event) => {
      if (event.touches.length !== 1) {
        gesture = null;
        return;
      }
      const viewport = findScrollViewport(event.target);
      const touch = event.touches[0];
      let rotated = false;
      try {
        rotated = window.parent.matchMedia("(orientation: portrait)").matches;
      } catch {
        rotated = false;
      }
      gesture = viewport ? {
        viewport,
        axis: rotated ? "y" : "x",
        startPosition: rotated ? touch.screenY : touch.screenX,
        moved: false,
      } : null;
    }, { capture: true, passive: true });

    document.addEventListener("touchmove", (event) => {
      if (!gesture || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const position = gesture.axis === "y" ? touch.screenY : touch.screenX;
      const distance = position - gesture.startPosition;
      if (Math.abs(distance) < 10) return;
      if (!event.cancelable) return;
      event.preventDefault();
      gesture.moved = true;
    }, { capture: true, passive: false });

    const goToAdjacentScreen = (viewport, distance) => {
      const screens = viewport.matches(".detail-window")
        ? Array.from(viewport.querySelectorAll(".detail-screen"))
        : Array.from(document.querySelectorAll(".page"));
      if (!screens.length) return;
      const currentIndex = screens.reduce((nearest, screen, index) => (
        Math.abs(screen.offsetLeft - viewport.scrollLeft)
          < Math.abs(screens[nearest].offsetLeft - viewport.scrollLeft)
          ? index
          : nearest
      ), 0);
      const direction = distance < 0 ? 1 : -1;
      const nextIndex = Math.max(0, Math.min(screens.length - 1, currentIndex + direction));
      viewport.scrollTo({ left: screens[nextIndex].offsetLeft, behavior: "smooth" });
    };

    const finishGesture = () => {
      if (gesture?.moved) {
        const distance = gesture.axis === "y"
          ? gesture.lastTouchY - gesture.startPosition
          : gesture.lastTouchX - gesture.startPosition;
        if (Math.abs(distance) >= 36) {
          goToAdjacentScreen(gesture.viewport, distance);
          suppressClickUntil = performance.now() + 350;
        }
      }
      gesture = null;
    };

    document.addEventListener("touchmove", (event) => {
      if (!gesture || event.touches.length !== 1) return;
      gesture.lastTouchX = event.touches[0].screenX;
      gesture.lastTouchY = event.touches[0].screenY;
    }, { capture: true, passive: true });
    document.addEventListener("touchend", finishGesture, { capture: true, passive: true });
    document.addEventListener("touchcancel", finishGesture, { capture: true, passive: true });
    document.addEventListener("click", (event) => {
      if (performance.now() > suppressClickUntil) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClickUntil = 0;
    }, true);
  }
})();
