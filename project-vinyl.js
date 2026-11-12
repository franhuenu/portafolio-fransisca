(() => {
  const button = document.querySelector(".vinyl-disc");
  const audio = document.querySelector(".vinyl-audio");
  const screen = button?.closest(".detail-screen");
  if (!button || !audio || !screen) return;

  let isActive = !screen.inert && screen.getAttribute("aria-hidden") !== "true";
  let isHovered = false;
  let hoverSuppressed = false;
  let playbackRequest = 0;

  audio.autoplay = false;
  audio.controls = false;

  const updateDisc = () => {
    const isPlaying = !audio.paused && !audio.ended;
    button.classList.toggle("is-spinning", isActive
      && (isPlaying || (isHovered && !hoverSuppressed)));
    button.setAttribute("aria-pressed", String(isPlaying));
    button.setAttribute("aria-label", `${isPlaying ? "Pausar" : "Reproducir"} Mi mamá me lo teje todo`);
  };

  const pauseAudio = () => {
    playbackRequest += 1;
    hoverSuppressed = true;
    audio.pause();
    updateDisc();
  };

  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    isHovered = true;
    updateDisc();
  });

  button.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    isHovered = false;
    hoverSuppressed = false;
    updateDisc();
  });

  button.addEventListener("click", async () => {
    if (!isActive) return;
    if (!audio.paused) {
      pauseAudio();
      return;
    }

    const request = ++playbackRequest;
    hoverSuppressed = false;
    try {
      // La activación del botón también cubre teclado y dispositivos táctiles.
      await audio.play();
    } catch {
      if (request !== playbackRequest) return;
      hoverSuppressed = true;
    }
    if (request === playbackRequest) updateDisc();
  });

  audio.addEventListener("play", () => {
    if (!isActive) pauseAudio();
    else updateDisc();
  });

  audio.addEventListener("pause", () => {
    if (audio.paused) hoverSuppressed = true;
    updateDisc();
  });

  audio.addEventListener("ended", () => {
    hoverSuppressed = true;
    updateDisc();
  });

  audio.addEventListener("error", () => {
    pauseAudio();
  });

  window.addEventListener("projectscreenchange", (event) => {
    isActive = event.detail?.id === screen.id;
    if (!isActive) {
      isHovered = false;
      pauseAudio();
    } else {
      // Volver a la pantalla no inicia música ni una animación pendiente.
      hoverSuppressed = false;
      updateDisc();
    }
  });

  window.addEventListener("pagehide", pauseAudio);
  updateDisc();
})();
