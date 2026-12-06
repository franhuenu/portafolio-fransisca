(() => {
  const viewport = document.querySelector(".detail-window");
  const panels = Array.from(document.querySelectorAll("[data-road-sidebar-panel]"));
  const team = document.querySelector(".detail-sidebar > .detail-team");
  const rolePanel = document.querySelector("[data-project-role-panel]");
  if (!viewport || !panels.length || !team || !rolePanel) return;

  const updateSidebar = (screenId) => {
    const showRoles = screenId === "cattaleya";
    team.hidden = showRoles;
    rolePanel.hidden = !showRoles;
    panels.forEach((panel) => {
      panel.hidden = showRoles || panel.dataset.roadSidebarPanel !== screenId;
    });
  };

  updateSidebar(viewport.dataset.activeScreen || "presentacion");
  window.addEventListener("projectscreenchange", (event) => {
    updateSidebar(event.detail.id);
  });
})();
