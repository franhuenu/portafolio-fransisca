(() => {
  const projectMenu = document.querySelector(".navigation-projects");
  const projectMenuTrigger = document.querySelector(".navigation-projects-trigger");
  const projectSubmenu = document.querySelector(".project-submenu");
  const projectMenuLinks = Array.from(document.querySelectorAll("[data-project-menu-category]"));
  let projectMenuOpenedByHover = false;

  document.querySelectorAll("video").forEach((video) => {
    video.playbackRate = 2;
  });

  const setProjectMenuOpen = (isOpen) => {
    projectSubmenu.hidden = !isOpen;
    projectMenuTrigger.setAttribute("aria-expanded", String(isOpen));
    if (!isOpen) projectMenuOpenedByHover = false;
  };

  projectMenu.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || !projectSubmenu.hidden) return;
    projectMenuOpenedByHover = true;
    setProjectMenuOpen(true);
  });

  projectMenu.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && projectMenuOpenedByHover
      && !projectMenu.contains(document.activeElement)) {
      setProjectMenuOpen(false);
    }
  });

  projectMenuTrigger.addEventListener("click", () => {
    const shouldOpen = projectSubmenu.hidden || projectMenuOpenedByHover;
    setProjectMenuOpen(shouldOpen);
    projectMenuOpenedByHover = false;
  });

  projectMenu.addEventListener("keydown", (event) => {
    const arrows = ["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"];
    if (projectSubmenu.hidden && !["ArrowDown", "ArrowUp"].includes(event.key)) return;
    if (!arrows.includes(event.key) && !["Home", "End"].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    setProjectMenuOpen(true);
    projectMenuOpenedByHover = false;
    const currentIndex = projectMenuLinks.indexOf(document.activeElement);
    let nextIndex;
    if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = projectMenuLinks.length - 1;
    else {
      const direction = ["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : -1;
      nextIndex = currentIndex === -1
        ? (direction > 0 ? 0 : projectMenuLinks.length - 1)
        : (currentIndex + direction + projectMenuLinks.length) % projectMenuLinks.length;
    }
    projectMenuLinks[nextIndex].focus({ preventScroll: true });
  });

  projectMenu.addEventListener("focusout", (event) => {
    if (!projectMenu.contains(event.relatedTarget)) setProjectMenuOpen(false);
  });

  document.addEventListener("click", (event) => {
    if (!projectMenu.contains(event.target)) setProjectMenuOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || projectSubmenu.hidden) return;
    event.preventDefault();
    event.stopPropagation();
    setProjectMenuOpen(false);
    projectMenuTrigger.focus({ preventScroll: true });
  });

  const mediaLightbox = document.createElement("dialog");
  mediaLightbox.className = "project-media-lightbox";
  mediaLightbox.setAttribute("aria-label", "Vista ampliada del proyecto");
  const lightboxContent = document.createElement("div");
  lightboxContent.className = "project-media-lightbox-content";
  const lightboxThumbnails = document.createElement("div");
  lightboxThumbnails.className = "project-media-lightbox-thumbnails";
  lightboxThumbnails.setAttribute("role", "group");
  lightboxThumbnails.setAttribute("aria-label", "Elegir imagen de la galería");
  lightboxThumbnails.hidden = true;
  const lightboxClose = document.createElement("button");
  lightboxClose.className = "project-media-lightbox-close";
  lightboxClose.type = "button";
  lightboxClose.setAttribute("aria-label", "Cerrar vista ampliada");
  lightboxClose.textContent = "×";
  const lightboxPrevious = document.createElement("button");
  lightboxPrevious.className = "project-media-lightbox-arrow project-media-lightbox-arrow--previous";
  lightboxPrevious.type = "button";
  lightboxPrevious.setAttribute("aria-label", "Imagen anterior");
  lightboxPrevious.textContent = "‹";
  lightboxPrevious.hidden = true;
  const lightboxNext = document.createElement("button");
  lightboxNext.className = "project-media-lightbox-arrow project-media-lightbox-arrow--next";
  lightboxNext.type = "button";
  lightboxNext.setAttribute("aria-label", "Imagen siguiente");
  lightboxNext.textContent = "›";
  lightboxNext.hidden = true;
  mediaLightbox.append(lightboxClose, lightboxPrevious, lightboxContent, lightboxNext, lightboxThumbnails);
  document.body.append(mediaLightbox);

  let openedMedia = null;
  let originalTabIndex = null;
  let galleryButtons = [];
  let lightboxThumbnailButtons = [];
  let backdropPointerDown = false;
  const closeMediaLightbox = () => {
    if (mediaLightbox.open) mediaLightbox.close();
  };
  lightboxClose.addEventListener("click", closeMediaLightbox);
  mediaLightbox.addEventListener("pointerdown", (event) => {
    backdropPointerDown = event.target === mediaLightbox;
  });
  mediaLightbox.addEventListener("click", (event) => {
    const clickedBackdrop = event.target === mediaLightbox && backdropPointerDown;
    backdropPointerDown = false;
    if (clickedBackdrop) closeMediaLightbox();
  });
  mediaLightbox.addEventListener("close", () => {
    lightboxContent.querySelector("video")?.pause();
    lightboxContent.replaceChildren();
    lightboxThumbnails.replaceChildren();
    lightboxThumbnails.hidden = true;
    lightboxPrevious.hidden = true;
    lightboxNext.hidden = true;
    mediaLightbox.classList.remove("has-gallery-thumbnails");
    galleryButtons = [];
    lightboxThumbnailButtons = [];
    if (openedMedia) {
      const wasVideo = openedMedia instanceof HTMLVideoElement;
      if (originalTabIndex === null) openedMedia.removeAttribute("tabindex");
      else openedMedia.setAttribute("tabindex", originalTabIndex);
      openedMedia.focus({ preventScroll: true });
      if (wasVideo && !document.hidden
        && openedMedia.closest(".detail-screen")?.getAttribute("aria-hidden") !== "true") {
        openedMedia.play().catch(() => {});
      }
    }
    openedMedia = null;
    originalTabIndex = null;
  });

  const selectGalleryImage = (index) => {
    const button = galleryButtons[index];
    const enlargedImage = lightboxContent.querySelector("img");
    if (!button || !enlargedImage) return;
    button.click();
    enlargedImage.src = button.dataset.gallerySrc;
    enlargedImage.alt = button.dataset.galleryAlt || button.dataset.galleryTitle || "Imagen de la galería";
    lightboxThumbnailButtons.forEach((thumbnail, thumbnailIndex) => {
      thumbnail.setAttribute("aria-pressed", String(thumbnailIndex === index));
    });
  };

  const moveGalleryImage = (direction) => {
    if (!galleryButtons.length) return;
    const selectedIndex = lightboxThumbnailButtons.findIndex((button) => button.getAttribute("aria-pressed") === "true");
    const nextIndex = (selectedIndex + direction + galleryButtons.length) % galleryButtons.length;
    selectGalleryImage(nextIndex);
  };

  let trackpadDeltaX = 0;
  let trackpadLocked = false;
  let trackpadResetTimer = 0;
  window.addEventListener("wheel", (event) => {
    if (!mediaLightbox.open) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!galleryButtons.length || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    if (trackpadLocked) {
      window.clearTimeout(trackpadResetTimer);
      trackpadResetTimer = window.setTimeout(() => { trackpadLocked = false; }, 220);
      return;
    }
    trackpadDeltaX += event.deltaX;
    if (Math.abs(trackpadDeltaX) < 36) return;
    moveGalleryImage(trackpadDeltaX < 0 ? 1 : -1);
    trackpadDeltaX = 0;
    trackpadLocked = true;
    trackpadResetTimer = window.setTimeout(() => { trackpadLocked = false; }, 360);
  }, { passive: false });

  lightboxPrevious.addEventListener("click", () => moveGalleryImage(-1));
  lightboxNext.addEventListener("click", () => moveGalleryImage(1));

  let galleryDragStartX = null;
  lightboxContent.addEventListener("pointerdown", (event) => {
    if (!galleryButtons.length || !(event.target instanceof HTMLImageElement)) return;
    galleryDragStartX = event.clientX;
    lightboxContent.setPointerCapture(event.pointerId);
  });
  lightboxContent.addEventListener("pointerup", (event) => {
    if (galleryDragStartX === null) return;
    const dragDistance = event.clientX - galleryDragStartX;
    galleryDragStartX = null;
    if (Math.abs(dragDistance) < 48) return;
    event.preventDefault();
    moveGalleryImage(dragDistance < 0 ? 1 : -1);
  });
  lightboxContent.addEventListener("pointercancel", () => { galleryDragStartX = null; });

  mediaLightbox.addEventListener("keydown", (event) => {
    if (!galleryButtons.length || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    const selectedIndex = lightboxThumbnailButtons.findIndex((button) => button.getAttribute("aria-pressed") === "true");
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (selectedIndex + direction + galleryButtons.length) % galleryButtons.length;
    selectGalleryImage(nextIndex);
    lightboxThumbnailButtons[nextIndex]?.focus({ preventScroll: true });
  });

  const openMediaLightbox = (media) => {
    openedMedia = media;
    originalTabIndex = media.getAttribute("tabindex");
    media.setAttribute("tabindex", "0");
    if (media instanceof HTMLVideoElement) media.pause();
    const enlargedMedia = media.cloneNode(true);
    enlargedMedia.removeAttribute("id");
    if (enlargedMedia instanceof HTMLVideoElement) {
      enlargedMedia.controls = true;
      enlargedMedia.autoplay = true;
      enlargedMedia.playsInline = true;
      enlargedMedia.playbackRate = media.playbackRate;
      enlargedMedia.addEventListener("loadedmetadata", () => {
        if (Number.isFinite(media.currentTime)) enlargedMedia.currentTime = media.currentTime;
      }, { once: true });
    }
    const gallery = media.closest(".book-gallery-main")?.closest(".book-gallery");
    galleryButtons = gallery ? Array.from(gallery.querySelectorAll(".gallery-thumbnail")) : [];
    lightboxThumbnailButtons = [];
    lightboxThumbnails.replaceChildren();
    if (galleryButtons.length > 1) {
      mediaLightbox.classList.add("has-gallery-thumbnails");
      lightboxThumbnails.hidden = false;
      lightboxPrevious.hidden = false;
      lightboxNext.hidden = false;
      const selectedIndex = Math.max(0, galleryButtons.findIndex((button) => button.getAttribute("aria-pressed") === "true"));
      galleryButtons.forEach((button, index) => {
        const thumbnail = document.createElement("button");
        thumbnail.className = "project-media-lightbox-thumbnail";
        thumbnail.type = "button";
        thumbnail.setAttribute("aria-label", button.dataset.galleryTitle || `Ver imagen ${index + 1}`);
        thumbnail.setAttribute("aria-pressed", String(index === selectedIndex));
        const thumbnailImage = document.createElement("img");
        thumbnailImage.src = button.dataset.gallerySrc;
        thumbnailImage.alt = "";
        thumbnail.append(thumbnailImage);
        thumbnail.addEventListener("click", () => selectGalleryImage(index));
        lightboxThumbnailButtons.push(thumbnail);
        lightboxThumbnails.append(thumbnail);
      });
    } else {
      mediaLightbox.classList.remove("has-gallery-thumbnails");
      lightboxThumbnails.hidden = true;
    }
    lightboxContent.replaceChildren(enlargedMedia);
    mediaLightbox.showModal();
    lightboxClose.focus({ preventScroll: true });
    if (enlargedMedia instanceof HTMLVideoElement) enlargedMedia.play().catch(() => {});
  };

  document.querySelectorAll(".detail-window .book-gallery-main img, .detail-window .the-road-flowchart img, .detail-window video").forEach((media) => {
    media.classList.add("project-detail-image");
    media.tabIndex = 0;
    media.title = `${media.getAttribute("aria-label") || media.alt || "Imagen del proyecto"}. Haz clic para ampliar.`;
    media.addEventListener("click", () => openMediaLightbox(media));
    media.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openMediaLightbox(media);
    });
  });

  const video = document.querySelector(".project-detail-video");
  if (!video) return;
  const hasSound = !video.hasAttribute("muted");
  const videoScreen = video.closest(".detail-screen");
  video.muted = !hasSound;
  video.defaultMuted = !hasSound;
  video.autoplay = !hasSound;
  video.loop = true;
  video.playsInline = true;
  video.playbackRate = Number(video.dataset.playbackRate) || 2;

  const resumeVideo = () => {
    if (hasSound && (document.hidden || videoScreen?.getAttribute("aria-hidden") === "true")) {
      video.pause();
      return;
    }
    if (document.hidden || !video.paused) return;
    const playback = video.play();
    if (playback) {
      // Los controles permiten iniciar el video si el navegador bloquea el autoplay con sonido.
      playback.catch(() => {});
    }
  };

  window.addEventListener("pageshow", resumeVideo);
  document.addEventListener("visibilitychange", resumeVideo);
  if (hasSound) {
    window.addEventListener("projectscreenchange", resumeVideo);
    window.addEventListener("pagehide", () => video.pause());
  }
  resumeVideo();
})();
