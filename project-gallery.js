(() => {
  const gallery = document.querySelector(".book-gallery[data-book-gallery]");
  if (!gallery) return;

  const main = gallery.querySelector(".book-gallery-main");
  const image = gallery.querySelector(".gallery-main-image");
  const kicker = gallery.querySelector(".gallery-caption-kicker");
  const title = gallery.querySelector(".gallery-caption-title");
  const description = gallery.querySelector(".gallery-caption-description");
  const buttons = Array.from(gallery.querySelectorAll(".gallery-thumbnail"));
  if (!main || !image || !kicker || !title || !description || !buttons.length) return;

  const screenId = gallery.closest(".detail-screen")?.id || "pagina-4";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const preparedImages = new Map();
  let selectedIndex = Math.max(0, buttons.findIndex((button) => button.getAttribute("aria-pressed") === "true"));
  let displayedIndex = selectedIndex;
  let requestedIndex = selectedIndex;
  let pendingIndex = null;
  let requestId = 0;
  let transitionTimer = 0;
  let finishTransition = null;

  const updateSelection = () => {
    buttons.forEach((button, index) => {
      const isSelected = index === selectedIndex;
      button.classList.toggle("is-selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
  };

  const prepareImage = (src) => {
    if (preparedImages.has(src)) return preparedImages.get(src);
    const asset = new Image();
    const ready = new Promise((resolve) => {
      asset.onload = () => {
        if (typeof asset.decode === "function") {
          asset.decode().then(() => resolve(true), () => resolve(asset.naturalWidth > 0));
        } else resolve(true);
      };
      asset.onerror = () => resolve(false);
      asset.src = src;
    }).then((loaded) => {
      if (!loaded) preparedImages.delete(src);
      return loaded;
    });
    preparedImages.set(src, ready);
    return ready;
  };

  const cancelTransition = () => {
    window.clearTimeout(transitionTimer);
    transitionTimer = 0;
    if (finishTransition) finishTransition();
    finishTransition = null;
  };

  const waitForFade = () => new Promise((resolve) => {
    finishTransition = resolve;
    transitionTimer = window.setTimeout(() => {
      transitionTimer = 0;
      finishTransition = null;
      resolve();
    }, 140);
  });

  const showImage = async (index) => {
    if (index === requestedIndex && (pendingIndex === index || displayedIndex === index)) return;
    const button = buttons[index];
    const src = button?.dataset.gallerySrc;
    if (!src) return;

    requestedIndex = index;
    const request = ++requestId;
    cancelTransition();
    if (index === displayedIndex) {
      pendingIndex = null;
      main.classList.remove("is-changing");
      return;
    }

    pendingIndex = index;
    const immediate = reducedMotion.matches;
    main.classList.toggle("is-changing", !immediate);
    const [loaded] = await Promise.all([
      prepareImage(src),
      immediate ? Promise.resolve() : waitForFade(),
    ]);
    if (request !== requestId) return;
    pendingIndex = null;
    if (!loaded) {
      requestedIndex = displayedIndex;
      main.classList.remove("is-changing");
      return;
    }

    // Cambiar imagen y textos juntos evita mostrar datos de dos piezas distintas.
    image.src = src;
    image.alt = button.dataset.galleryAlt || "";
    kicker.textContent = button.dataset.galleryKicker || "";
    title.textContent = button.dataset.galleryTitle || "";
    description.textContent = button.dataset.galleryDescription || "";
    displayedIndex = index;
    main.classList.remove("is-changing");
    window.dispatchEvent(new CustomEvent("bookscontentchange", { detail: { index, src } }));
  };

  buttons.forEach((button, index) => {
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") showImage(index);
    });
    button.addEventListener("focus", () => showImage(index));
    button.addEventListener("click", () => {
      selectedIndex = index;
      updateSelection();
      showImage(index);
    });
  });

  gallery.addEventListener("pointerleave", () => showImage(selectedIndex));
  gallery.addEventListener("focusout", (event) => {
    if (!gallery.contains(event.relatedTarget)) showImage(selectedIndex);
  });
  window.addEventListener("projectscreenchange", (event) => {
    if (event.detail?.id !== screenId) showImage(selectedIndex);
  });
  updateSelection();
})();
