(() => {
  const contentWindow = document.querySelector(".content-window");
  const pageLinks = document.querySelectorAll("[data-page]");
  const sections = document.querySelectorAll(".page");
  const home = document.querySelector(".home");
  const nameTrigger = document.querySelector(".name-trigger");
  const phrase = document.querySelector(".home-phrase");
  const projectCategories = Array.from(document.querySelectorAll("[data-project-category]"));
  const brandingProjectDots = document.querySelector(".branding-project-dots");
  const uxuiProjectDots = document.querySelector(".uxui-project-dots");
  const projectCards = Array.from(document.querySelectorAll(".project-card[data-category]"));
  const projectCarouselButtons = Array.from(document.querySelectorAll("[data-project-direction]"));
  const projectMenu = document.querySelector(".navigation-projects");
  const projectMenuTrigger = document.querySelector(".navigation-projects-trigger");
  const projectSubmenu = document.querySelector(".project-submenu");
  const projectMenuLinks = Array.from(document.querySelectorAll("[data-project-menu-category]"));
  const pageCount = sections.length;
  let activePage = 0;
  const requestedCategory = new URLSearchParams(location.search).get("categoria");
  let selectedCategory = projectCategories.some((button) => button.dataset.projectCategory === requestedCategory)
    ? requestedCategory
    : "uxui";
  let previewCategory = null;
  let displayedCategory = selectedCategory;
  const projectIndexByCategory = new Map(projectCategories.map((button) => [button.dataset.projectCategory, 0]));
  let displayedProjectIndex = 0;
  let categoryTransitionTimer;
  let wheelLocked = false;
  let settleTimer;
  let pointerIsOverName = false;
  let clickPinned = false;
  let dismissedWhileHovered = false;
  let viewportWidth = contentWindow.clientWidth;
  let resizing = false;
  let resizeTimer;
  let navigationTarget = null;
  let projectMenuOpenedByHover = false;
  let touchStart = null;

  const projectsForCategory = (category) => projectCards.filter((card) => card.dataset.category === category);

  const setProjectMenuOpen = (isOpen) => {
    projectSubmenu.hidden = !isOpen;
    projectMenuTrigger.setAttribute("aria-expanded", String(isOpen));
    if (!isOpen) projectMenuOpenedByHover = false;
  };

  const updateNavigation = () => {
    if (activePage !== 1) setProjectMenuOpen(false);
    pageLinks.forEach((link) => {
      if (Number(link.dataset.page) === activePage) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const updateHomeInteraction = () => {
    const isActive = activePage === 0
      && (clickPinned || (pointerIsOverName && !dismissedWhileHovered));
    home.classList.toggle("is-active", isActive);
    nameTrigger.setAttribute("aria-pressed", String(clickPinned));
    phrase.setAttribute("aria-hidden", String(!isActive));
  };

  const closeHomeInteraction = () => {
    pointerIsOverName = false;
    clickPinned = false;
    dismissedWhileHovered = false;
    updateHomeInteraction();
  };

  const updateProjectCategory = () => {
    const activeCategory = previewCategory || selectedCategory;
    const activeProjectIndex = projectIndexByCategory.get(activeCategory) || 0;
    const activeCategoryProjects = projectsForCategory(activeCategory);
    projectCategories.forEach((button) => {
      button.classList.toggle("is-current", button.dataset.projectCategory === activeCategory);
      button.setAttribute("aria-pressed", String(button.dataset.projectCategory === selectedCategory));
    });
    brandingProjectDots.hidden = activePage !== 1 || activeCategory !== "branding";
    brandingProjectDots.setAttribute("aria-label", `Proyecto ${activeProjectIndex + 1} de ${projectsForCategory("branding").length}`);
    brandingProjectDots.querySelectorAll("span").forEach((dot, index) => {
      dot.classList.toggle("is-current", index === activeProjectIndex);
    });
    uxuiProjectDots.hidden = activePage !== 1 || activeCategory !== "uxui";
    uxuiProjectDots.setAttribute("aria-label", `Proyecto ${activeProjectIndex + 1} de ${projectsForCategory("uxui").length}`);
    uxuiProjectDots.querySelectorAll("span").forEach((dot, index) => {
      dot.classList.toggle("is-current", index === activeProjectIndex);
    });
    projectMenuLinks.forEach((link) => {
      const isSelected = link.dataset.projectMenuCategory === selectedCategory;
      link.classList.toggle("is-current", isSelected);
      if (isSelected) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    projectCarouselButtons.forEach((button) => {
      const direction = Number(button.dataset.projectDirection);
      const isAtBoundary = direction < 0
        ? activeProjectIndex <= 0
        : activeProjectIndex >= activeCategoryProjects.length - 1;
      button.hidden = isAtBoundary;
      button.disabled = isAtBoundary;
    });
    window.clearTimeout(categoryTransitionTimer);
    if (activeCategory === displayedCategory && activeProjectIndex === displayedProjectIndex) {
      projectCards.forEach((card) => card.classList.remove("is-fading"));
      return;
    }

    projectCards.forEach((card) => card.classList.add("is-fading"));
    categoryTransitionTimer = window.setTimeout(() => {
      displayedCategory = activeCategory;
      displayedProjectIndex = activeProjectIndex;
      projectCards.forEach((card) => {
        card.hidden = card.dataset.category !== activeCategory
          || Number(card.dataset.projectIndex || 0) !== activeProjectIndex;
      });
      window.requestAnimationFrame(() => {
        projectCards.forEach((card) => card.classList.remove("is-fading"));
      });
    }, 300);
  };

  const showPage = (index) => {
    const nextPage = Math.max(0, Math.min(pageCount - 1, index));
    if (nextPage !== activePage) {
      home.classList.add("is-transition-hidden");
      closeHomeInteraction();
    } else if (nextPage !== 0) {
      closeHomeInteraction();
    }
    activePage = nextPage;
    navigationTarget = nextPage;
    updateNavigation();
    document.body.classList.toggle("is-about", activePage === 2);
    document.body.classList.toggle("is-projects", activePage === 1);
    document.body.classList.toggle("is-contacts", activePage === 3);
    updateProjectCategory();
    updateHomeInteraction();
    contentWindow.scrollTo({
      left: activePage * contentWindow.clientWidth,
      behavior: "smooth",
    });
    sections.forEach((section, sectionIndex) => {
      section.setAttribute("aria-hidden", String(sectionIndex !== activePage));
    });

    const activeSection = sections[activePage];
    if (activeSection.id) {
      history.replaceState(null, "", `#${activeSection.id}`);
    }
  };

  nameTrigger.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    pointerIsOverName = true;
    dismissedWhileHovered = false;
    updateHomeInteraction();
  });

  nameTrigger.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    pointerIsOverName = false;
    dismissedWhileHovered = false;
    updateHomeInteraction();
  });

  nameTrigger.addEventListener("click", () => {
    if (clickPinned) {
      clickPinned = false;
      dismissedWhileHovered = pointerIsOverName;
    } else {
      clickPinned = true;
      dismissedWhileHovered = false;
    }
    updateHomeInteraction();
  });

  pageLinks.forEach((link) => {
    if (link === projectMenuTrigger) return;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      showPage(Number(link.dataset.page));
    });
  });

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

  projectMenuLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      selectedCategory = link.dataset.projectMenuCategory;
      previewCategory = null;
      projectIndexByCategory.set(selectedCategory, 0);
      updateProjectCategory();
      showPage(1);
      setProjectMenuOpen(false);
      projectMenuTrigger.focus({ preventScroll: true });
    });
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

  projectCategories.forEach((button, index) => {
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      previewCategory = button.dataset.projectCategory;
      updateProjectCategory();
    });

    button.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "touch") return;
      previewCategory = null;
      updateProjectCategory();
    });

    button.addEventListener("focus", () => {
      previewCategory = button.dataset.projectCategory;
      updateProjectCategory();
    });

    button.addEventListener("blur", () => {
      previewCategory = null;
      updateProjectCategory();
    });

    button.addEventListener("click", () => {
      selectedCategory = button.dataset.projectCategory;
      previewCategory = null;
      projectIndexByCategory.set(selectedCategory, 0);
      updateProjectCategory();
    });

    button.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      const direction = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1;
      const nextIndex = (index + direction + projectCategories.length) % projectCategories.length;
      projectCategories[nextIndex].focus();
    });
  });

  projectCarouselButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = previewCategory || selectedCategory;
      const categoryProjects = projectsForCategory(category);
      if (categoryProjects.length < 2) return;
      const currentIndex = projectIndexByCategory.get(category) || 0;
      const direction = Number(button.dataset.projectDirection);
      const nextIndex = currentIndex + direction;
      if (nextIndex < 0 || nextIndex >= categoryProjects.length) return;
      projectIndexByCategory.set(category, nextIndex);
      previewCategory = null;
      updateProjectCategory();
    });
    button.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") event.stopPropagation();
    });
  });

  document.querySelector(".brand").addEventListener("click", (event) => {
    event.preventDefault();
    closeHomeInteraction();
    showPage(0);
  });

  window.addEventListener("wheel", (event) => {
    // En móvil, cada página puede desplazarse verticalmente sin cambiar de sección.
    if (window.matchMedia("(max-width: 700px)").matches) return;
    const currentSection = sections[activePage];
    if (currentSection.scrollHeight > currentSection.clientHeight
      && getComputedStyle(currentSection).overflowY === "auto"
      && Math.abs(event.deltaY) > Math.abs(event.deltaX)) return;
    event.preventDefault();
    if (wheelLocked) return;

    const scrollDelta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX
      : event.deltaY;
    if (scrollDelta === 0) return;

    wheelLocked = true;
    showPage(activePage + (scrollDelta > 0 ? 1 : -1));
    window.setTimeout(() => {
      wheelLocked = false;
    }, 700);
  }, { passive: false });

  window.addEventListener("keydown", (event) => {
    if (window.matchMedia("(max-width: 700px)").matches
      && ["ArrowDown", "ArrowUp", "Home"].includes(event.key)) return;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      showPage(activePage + 1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      showPage(activePage - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      showPage(0);
    }
  });

  contentWindow.addEventListener("scroll", () => {
    if (resizing || contentWindow.clientWidth !== viewportWidth) return;
    if (contentWindow.scrollLeft > 0 && activePage === 0 && home.classList.contains("is-active")) {
      home.classList.add("is-transition-hidden");
      closeHomeInteraction();
    }

    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(() => {
      // No interpretar una posición intermedia de la animación como otra sección.
      if (navigationTarget !== null) {
        const targetLeft = navigationTarget * contentWindow.clientWidth;
        if (Math.abs(contentWindow.scrollLeft - targetLeft) > 1) return;
        navigationTarget = null;
      }
      const nearestPage = Math.round(contentWindow.scrollLeft / contentWindow.clientWidth);
      if (nearestPage !== activePage) {
        closeHomeInteraction();
        activePage = Math.max(0, Math.min(pageCount - 1, nearestPage));
        updateNavigation();
        document.body.classList.toggle("is-about", activePage === 2);
        document.body.classList.toggle("is-projects", activePage === 1);
        document.body.classList.toggle("is-contacts", activePage === 3);
        updateHomeInteraction();
        sections.forEach((section, sectionIndex) => {
          section.setAttribute("aria-hidden", String(sectionIndex !== activePage));
        });
        const activeSection = sections[activePage];
        history.replaceState(null, "", `#${activeSection.id}`);
      }
      home.classList.remove("is-transition-hidden");
    }, 100);
  });

  contentWindow.addEventListener("pointerdown", (event) => {
    navigationTarget = null;
    if (event.pointerType !== "touch" || window.matchMedia("(max-width: 700px)").matches) return;
    touchStart = { x: event.clientX, y: event.clientY };
  }, { passive: true });
  contentWindow.addEventListener("pointerup", (event) => {
    if (!touchStart || event.pointerType !== "touch") return;
    const deltaX = event.clientX - touchStart.x;
    const deltaY = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 45) return;
    if (activePage === 1 && Math.abs(deltaX) > Math.abs(deltaY)) {
      const category = displayedCategory;
      const categoryProjects = projectsForCategory(category);
      const currentIndex = projectIndexByCategory.get(category) || 0;
      const nextIndex = currentIndex + (deltaX < 0 ? 1 : -1);
      if (nextIndex >= 0 && nextIndex < categoryProjects.length) {
        projectIndexByCategory.set(category, nextIndex);
        previewCategory = null;
        updateProjectCategory();
      }
      return;
    }
    // Los gestos verticales recorren las pantallas incluso en modo escritorio.
    if (Math.abs(deltaY) > Math.abs(deltaX)) showPage(activePage + (deltaY < 0 ? 1 : -1));
  }, { passive: true });
  contentWindow.addEventListener("pointercancel", () => { touchStart = null; });

  // Conservar la sección activa al rotar el teléfono o redimensionar la ventana.
  new ResizeObserver(() => {
    if (contentWindow.clientWidth === viewportWidth) return;
    resizing = true;
    window.clearTimeout(settleTimer);
    window.clearTimeout(resizeTimer);
    viewportWidth = contentWindow.clientWidth;
    contentWindow.scrollTo({ left: activePage * viewportWidth, behavior: "instant" });
    resizeTimer = window.setTimeout(() => { resizing = false; }, 150);
  }).observe(contentWindow);

  const initialPage = Array.from(sections).findIndex((section) => `#${section.id}` === location.hash);
  projectCards.forEach((card) => {
    card.hidden = card.dataset.category !== selectedCategory
      || Number(card.dataset.projectIndex || 0) !== 0;
  });
  updateProjectCategory();
  showPage(initialPage > -1 ? initialPage : 0);
})();
