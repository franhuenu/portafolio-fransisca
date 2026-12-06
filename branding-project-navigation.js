(() => {
  const link = document.querySelector(".project-end-link--next");
  if (!link) return;

  const page = window.location.pathname.split("/").pop().toLowerCase();
  const currentProject = page === "labra.html"
    ? "labra"
    : page === "31-minutos.html"
      ? "31-minutos"
      : null;
  if (!currentProject) return;

  const validProjects = new Set(["labra", "31-minutos"]);
  const requestedOrigin = new URLSearchParams(window.location.search).get("origen");
  const navigationType = window.performance.getEntriesByType("navigation")[0]?.type;
  let storedOrigin = null;
  try {
    storedOrigin = window.sessionStorage.getItem("branding-project-navigation-origin");
  } catch {
    storedOrigin = null;
  }
  const returningToPage = navigationType === "reload" || navigationType === "back_forward";
  const origin = validProjects.has(requestedOrigin)
    ? requestedOrigin
    : (returningToPage && validProjects.has(storedOrigin) ? storedOrigin : currentProject);

  try {
    window.sessionStorage.setItem("branding-project-navigation-origin", origin);
  } catch {
    // The origin is also carried in the URL, so navigation still works if storage is unavailable.
  }

  const isOriginPage = currentProject === origin;
  const destination = isOriginPage
    ? (currentProject === "labra" ? "31-minutos" : "labra")
    : origin;
  const label = isOriginPage ? "VER SIGUIENTE PROYECTO" : "VER PROYECTO ANTERIOR";
  const arrow = link.querySelector("span");
  link.href = `${destination}.html?origen=${encodeURIComponent(origin)}`;
  link.setAttribute("aria-label", label);
  if (arrow) {
    link.textContent = `${label} `;
    arrow.textContent = isOriginPage ? "→" : "←";
    link.append(arrow);
  } else {
    link.textContent = label;
  }
})();
