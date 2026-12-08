(() => {
  const viewport = document.querySelector(".detail-window");
  if (!viewport) return;

  const screens = Array.from(viewport.querySelectorAll(".detail-screen"));
  if (!screens.length) return;
  const sidebar = document.querySelector(".detail-sidebar");
  const endNavigation = document.querySelector(".project-end-navigation");
  const contactsLink = document.querySelector('.navigation a[href="#contactos"]');
  const projectMenuTrigger = document.querySelector(".navigation-projects-trigger");

  const normalizeViewportWidth = () => {
    viewport.style.removeProperty("width");
    viewport.style.removeProperty("right");
    const availableWidth = viewport.getBoundingClientRect().width;
    if (!availableWidth) return;
    // Evitar que el redondeo del último panel deje asomar la pantalla anterior.
    viewport.style.width = `${Math.floor(availableWidth)}px`;
    viewport.style.right = "auto";
  };
  normalizeViewportWidth();

  const mobile = window.matchMedia("(max-width: 700px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lastIndex = screens.length - 1;
  let activeIndex = -1;
  let navigationTarget = null;
  let viewportWidth = viewport.getBoundingClientRect().width;
  let wheelLocked = false;
  let settleTimer;
  let resizeTimer;
  let resizing = false;
  let touchStart = null;

  const clampIndex = (index) => Math.max(0, Math.min(lastIndex, index));
  const indexFromHash = () => screens.findIndex((screen) => `#${screen.id}` === location.hash);
  const screenLeft = (index) => screens[index].offsetLeft;

  const activateScreen = (index, writeHistory = true) => {
    const nextIndex = clampIndex(index);
    const changed = nextIndex !== activeIndex;
    activeIndex = nextIndex;

    screens.forEach((screen, screenIndex) => {
      const inactive = screenIndex !== activeIndex;
      screen.inert = inactive;
      screen.setAttribute("aria-hidden", String(inactive));
    });

    const activeScreen = screens[activeIndex];
    const isContacts = activeScreen.classList.contains("project-contact-screen");
    document.body.classList.toggle("is-contacts", isContacts);
    document.body.classList.toggle("is-projects", !isContacts);
    if (sidebar) {
      sidebar.inert = isContacts;
      sidebar.setAttribute("aria-hidden", String(isContacts));
    }
    if (endNavigation) {
      endNavigation.hidden = !isContacts;
      endNavigation.inert = !isContacts;
    }
    [ [contactsLink, isContacts], [projectMenuTrigger, !isContacts] ].forEach(([link, current]) => {
      if (!link) return;
      if (current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    viewport.dataset.activeScreen = activeScreen.id;
    if (writeHistory && location.hash !== `#${activeScreen.id}`) {
      history.replaceState(history.state, "", `#${activeScreen.id}`);
    }

    if (changed) {
      window.dispatchEvent(new CustomEvent("projectscreenchange", {
        detail: { index: activeIndex, id: activeScreen.id },
      }));
    }
  };

  const showScreen = (index, { instant = false, writeHistory = true } = {}) => {
    const nextIndex = clampIndex(index);
    window.clearTimeout(settleTimer);
    navigationTarget = nextIndex;
    activateScreen(nextIndex, writeHistory);
    viewport.scrollTo({
      left: screenLeft(nextIndex),
      behavior: instant || reducedMotion.matches ? "instant" : "smooth",
    });

    if (Math.abs(viewport.scrollLeft - screenLeft(nextIndex)) <= 1) {
      navigationTarget = null;
    }
  };

  const canScrollContacts = (direction) => {
    const screen = screens[activeIndex];
    if (!screen.classList.contains("project-contact-screen")) return false;
    return direction > 0
      ? screen.scrollTop + screen.clientHeight < screen.scrollHeight - 1
      : screen.scrollTop > 1;
  };

  window.addEventListener("wheel", (event) => {
    // En móvil se conserva el gesto horizontal nativo; las pantallas no desplazan en vertical.
    if (event.defaultPrevented || event.ctrlKey || mobile.matches) return;
    const target = event.target instanceof Element ? event.target : document.body;
    if (target.closest(".project-media-lightbox")) return;
    if (target.closest(".navigation, button, input, textarea, select, video[controls], [contenteditable='true'], [role='slider'], [data-scroll-native]")) return;

    const isVertical = Math.abs(event.deltaY) > Math.abs(event.deltaX);
    const delta = isVertical ? event.deltaY : event.deltaX;
    if (delta === 0) return;
    if (isVertical && canScrollContacts(delta)) return;
    event.preventDefault();
    if (wheelLocked) return;

    wheelLocked = true;
    showScreen(activeIndex + (delta > 0 ? 1 : -1));
    window.setTimeout(() => { wheelLocked = false; }, 700);
  }, { passive: false });

  window.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target instanceof Element ? event.target : document.body;
    if (target.closest(".project-media-lightbox")) return;
    if (target.closest(".navigation, a, button, input, textarea, select, summary, video[controls], [contenteditable='true'], [role='slider']")) return;
    if (mobile.matches && ["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    if (["ArrowDown", "ArrowUp"].includes(event.key)) {
      const direction = event.key === "ArrowDown" ? 1 : -1;
      if (canScrollContacts(direction)) {
        event.preventDefault();
        screens[activeIndex].scrollBy({ top: direction * 48, behavior: "instant" });
        return;
      }
    }

    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = activeIndex + 1;
    else if (event.key === "ArrowLeft") nextIndex = activeIndex - 1;
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const direction = event.key === "ArrowDown" ? 1 : -1;
      nextIndex = activeIndex + direction;
    } else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = lastIndex;
    else return;

    event.preventDefault();
    showScreen(nextIndex);
  });

  viewport.addEventListener("scroll", () => {
    if (resizing || Math.abs(viewport.getBoundingClientRect().width - viewportWidth) > 0.01) return;
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(() => {
      // Una posición intermedia de scrollTo no debe activar otra pantalla.
      if (navigationTarget !== null) {
        const targetLeft = screenLeft(navigationTarget);
        if (Math.abs(viewport.scrollLeft - targetLeft) > 1) return;
        navigationTarget = null;
      }
      const nearestIndex = screens.reduce((nearest, screen, index) => (
        Math.abs(screen.offsetLeft - viewport.scrollLeft) < Math.abs(screenLeft(nearest) - viewport.scrollLeft)
          ? index
          : nearest
      ), 0);
      activateScreen(nearestIndex);
    }, 100);
  });

  viewport.addEventListener("pointerdown", () => {
    navigationTarget = null;
    window.clearTimeout(settleTimer);
  });

  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || mobile.matches) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("button, a, input, textarea, select, video[controls], [contenteditable='true'], [role='slider'], [data-scroll-native]")) return;
    touchStart = { x: event.clientX, y: event.clientY };
  }, { passive: true });
  viewport.addEventListener("pointerup", (event) => {
    if (!touchStart || event.pointerType !== "touch") return;
    const deltaX = event.clientX - touchStart.x;
    const deltaY = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 45) return;

    if (screens[activeIndex].classList.contains("project-contact-screen")
      && Math.abs(deltaY) > Math.abs(deltaX)) return;
    const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
    showScreen(activeIndex + (delta < 0 ? 1 : -1));
  }, { passive: true });
  viewport.addEventListener("pointercancel", () => { touchStart = null; });

  window.addEventListener("resize", normalizeViewportWidth);

  new ResizeObserver(() => {
    const nextWidth = viewport.getBoundingClientRect().width;
    if (!nextWidth || Math.abs(nextWidth - viewportWidth) <= 0.01) return;
    resizing = true;
    window.clearTimeout(settleTimer);
    window.clearTimeout(resizeTimer);
    viewportWidth = nextWidth;
    navigationTarget = null;
    viewport.scrollTo({ left: screenLeft(activeIndex), behavior: "instant" });
    resizeTimer = window.setTimeout(() => { resizing = false; }, 150);
  }).observe(viewport);

  const followHash = () => {
    const index = indexFromHash();
    if (index !== -1) showScreen(index, { writeHistory: false });
  };
  window.addEventListener("hashchange", followHash);
  window.addEventListener("popstate", followHash);

  const initialIndex = indexFromHash();
  showScreen(initialIndex === -1 ? 0 : initialIndex, { instant: true });
})();
