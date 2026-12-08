(() => {
  const screens = Array.from(document.querySelectorAll(".detail-screen"));
  const contentSelector = [
    ".detail-manual",
    ".detail-identities",
    ".detail-summary",
    ".vinyl-copy",
    ".vinyl-character",
    ".vinyl-packaging",
    ".book-cover",
    ".book-scene",
    ".book-postcards",
    ".book-copy",
    ".book-gallery",
    ".book-gallery-main",
    ".gallery-thumbnails",
    "[data-project-fit]",
  ].join(", ");
  let scheduledFrame = 0;

  const fitScreens = () => {
    scheduledFrame = 0;
    if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) {
      screens.forEach((screen) => {
        const stage = screen.querySelector(":scope > .detail-screen-content");
        if (stage) stage.style.transform = "none";
      });
      return;
    }
    const footerReserve = Math.max(48, window.innerHeight * 0.06);
    const headerReserve = Math.max(72, window.innerHeight * 0.12);

    screens.forEach((screen) => {
      const stage = screen.querySelector(":scope > .detail-screen-content");
      if (!stage) return;

      // Medir la composición original; la escala anterior no debe acumularse.
      stage.style.transform = "none";
      const children = Array.from(stage.querySelectorAll(contentSelector)).filter((child) =>
        child.matches(contentSelector) && child.getClientRects().length > 0);
      if (!children.length || !screen.clientWidth || !screen.clientHeight) return;

      const screenBox = screen.getBoundingClientRect();
      const boxes = children.map((child) => child.getBoundingClientRect());
      const minTop = Math.min(...boxes.map((box) => box.top - screenBox.top));
      const maxRight = Math.max(...boxes.map((box) => box.right - screenBox.left));
      const maxBottom = Math.max(...boxes.map((box) => box.bottom - screenBox.top));
      const originY = Math.min(minTop, headerReserve);
      const availableBottom = screen.clientHeight - footerReserve;

      let scale = 1;
      if (maxRight > screen.clientWidth) {
        scale = Math.min(scale, screen.clientWidth / maxRight);
      }
      if (maxBottom > availableBottom && maxBottom > originY) {
        scale = Math.min(scale, (availableBottom - originY) / (maxBottom - originY));
      }

      // El origen conserva el espacio del encabezado al reducir el contenido.
      stage.style.transformOrigin = `0 ${originY}px`;
      stage.style.transform = scale < 1 ? `scale(${Math.max(0, scale)})` : "none";
    });
  };

  const scheduleFit = () => {
    if (!scheduledFrame) scheduledFrame = window.requestAnimationFrame(fitScreens);
  };

  // Observar solo las pantallas estables evita ciclos por la escala del contenido.
  const resizeObserver = new ResizeObserver(scheduleFit);
  screens.forEach((screen) => resizeObserver.observe(screen));
  window.addEventListener("resize", scheduleFit);
  window.addEventListener("orientationchange", scheduleFit);
  window.addEventListener("pageshow", scheduleFit);
  window.addEventListener("bookscontentchange", scheduleFit);
  document.addEventListener("load", scheduleFit, true);
  document.addEventListener("loadedmetadata", scheduleFit, true);
  if (document.fonts) document.fonts.ready.then(scheduleFit);
  scheduleFit();
})();
