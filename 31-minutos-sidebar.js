(() => {
  const viewport = document.querySelector(".detail-window");
  const rolePanel = document.querySelector("[data-project-role-panel]");
  const defaultSidebar = Array.from(document.querySelectorAll(".detail-sidebar > .detail-team, .detail-sidebar > .detail-resources"));
  if (!viewport || !rolePanel) return;

  const updateSidebar = (screenId) => {
    const showRoles = screenId === "vinilo" || screenId === "pagina-3";
    document.body.classList.toggle("is-role-panel-screen", showRoles);
    rolePanel.hidden = !showRoles;
    defaultSidebar.forEach((item) => {
      item.hidden = showRoles;
    });
  };

  window.addEventListener("projectscreenchange", (event) => {
    updateSidebar(event.detail.id);
  });
  updateSidebar(viewport.dataset.activeScreen || "presentacion");
})();
