(() => {
  const projectMenu = document.querySelector(".navigation-projects");
  const projectMenuTrigger = document.querySelector(".navigation-projects-trigger");
  const projectSubmenu = document.querySelector(".project-submenu");
  const projectMenuLinks = Array.from(document.querySelectorAll("[data-project-menu-category]"));
  let projectMenuOpenedByHover = false;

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

  const video = document.querySelector(".project-detail-video");
  if (!video) return;
  const hasSound = !video.hasAttribute("muted");
  const videoScreen = video.closest(".detail-screen");
  video.muted = !hasSound;
  video.defaultMuted = !hasSound;
  video.autoplay = !hasSound;
  video.loop = true;
  video.playsInline = true;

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
