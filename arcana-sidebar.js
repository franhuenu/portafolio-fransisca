(() => {
  const label = document.querySelector("[data-arcana-role-label]");
  const content = document.querySelector("[data-arcana-role-content]");
  const viewport = document.querySelector(".detail-window");
  const hideOnInvestigation = Array.from(document.querySelectorAll("[data-arcana-hide-on-investigation]"));
  const defaultSidebarItems = Array.from(document.querySelectorAll(".detail-team, .detail-resources"));
  const rolePanel = document.querySelector("[data-arcana-role-panel]");
  if (!label || !content || !viewport) return;

  const screenContent = {
    presentacion: {
      label: "Herramientas",
      items: ["Adobe Illustrator", "Adobe Photoshop", "Adobe InDesign"],
    },
    investigacion: {
      label: "Roles compartidos",
      items: [
        "Investigación en terreno.",
        "Análisis de referentes.",
        "Análisis de problemáticas.",
        "Desarrollo conceptual.",
        "Propuesta final",
      ],
    },
    galeria: {
      label: "Herramientas",
      items: ["Adobe Illustrator", "Adobe Photoshop", "Adobe InDesign"],
    },
  };

  const updateSidebar = (screenId) => {
    const state = screenContent[screenId] || screenContent.presentacion;
    const isInvestigation = screenId === "investigacion";
    defaultSidebarItems.forEach((item) => {
      item.hidden = isInvestigation;
    });
    if (rolePanel) rolePanel.hidden = !isInvestigation;
    label.textContent = state.label;
    hideOnInvestigation.forEach((item) => {
      item.hidden = isInvestigation;
    });
    const nodes = [];
    state.items.forEach((item, index) => {
      if (index > 0) nodes.push(document.createElement("br"));
      nodes.push(document.createTextNode(item));
    });
    content.replaceChildren(...nodes);
  };

  window.addEventListener("projectscreenchange", (event) => {
    updateSidebar(event.detail.id);
  });
  updateSidebar(viewport.dataset.activeScreen || "presentacion");
})();
