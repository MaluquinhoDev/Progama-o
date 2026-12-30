(() => {
  "use strict";
  const viewport = document.querySelector(".viewport-wrap");
  const canvas = document.getElementById("world");
  const controls = document.getElementById("mobileControls");
  const fullscreenButton = document.getElementById("fullscreenBtn");
  const controlsButton = document.getElementById("controlsToggleBtn");
  const root = document.documentElement;
  if (!viewport || !canvas || !fullscreenButton || !controlsButton) return;

  const visualViewport = window.visualViewport;
  const getFullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  const canFullscreen = Boolean(viewport.requestFullscreen || viewport.webkitRequestFullscreen);
  fullscreenButton.hidden = !canFullscreen;

  function updateViewport() {
    const height = visualViewport?.height || window.innerHeight || document.documentElement.clientHeight;
    const width = visualViewport?.width || window.innerWidth || document.documentElement.clientWidth;
    root.style.setProperty("--browser-visible-height", Math.max(1, Math.round(height)) + "px");
    root.style.setProperty("--browser-visible-width", Math.max(1, Math.round(width)) + "px");
    viewport.classList.toggle("narrow-viewport", width < 520);
  }

  function updateFullscreen() {
    const active = getFullscreenElement() === viewport;
    viewport.classList.toggle("browser-fullscreen", active);
    fullscreenButton.textContent = active ? "SAIR DA TELA CHEIA ↙" : "TELA CHEIA ⛶";
    fullscreenButton.setAttribute("aria-pressed", String(active));
  }

  function updateControlsButton() {
    const hidden = root.classList.contains("touch-controls-hidden");
    controlsButton.textContent = hidden ? "MOSTRAR CONTROLES" : "OCULTAR CONTROLES";
    controlsButton.setAttribute("aria-pressed", String(!hidden));
  }

  controlsButton.addEventListener("click", () => {
    root.classList.toggle("touch-controls-hidden");
    if (root.classList.contains("touch-controls-hidden")) window.MobileControls?.releaseAll();
    updateControlsButton();
  });

  fullscreenButton.addEventListener("click", async () => {
    try {
      if (getFullscreenElement()) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else if (viewport.requestFullscreen) {
        await viewport.requestFullscreen();
      } else if (viewport.webkitRequestFullscreen) {
        viewport.webkitRequestFullscreen();
      }
    } catch (error) {
      const toast = document.getElementById("toast");
      if (toast) {
        toast.textContent = "Este navegador não permitiu abrir a tela cheia.";
        toast.classList.add("show");
        window.setTimeout(() => toast.classList.remove("show"), 2600);
      }
    }
    updateFullscreen();
    updateViewport();
  });

  ["resize", "orientationchange", "pageshow"].forEach(type => {
    window.addEventListener(type, updateViewport, { passive: true });
  });
  visualViewport?.addEventListener("resize", updateViewport, { passive: true });
  visualViewport?.addEventListener("scroll", updateViewport, { passive: true });
  document.addEventListener("fullscreenchange", () => {
    updateFullscreen();
    updateViewport();
  });
  document.addEventListener("webkitfullscreenchange", () => {
    updateFullscreen();
    updateViewport();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) window.MobileControls?.releaseAll();
    else updateViewport();
  });
  window.addEventListener("pagehide", () => window.MobileControls?.releaseAll());

  canvas.addEventListener("contextmenu", event => event.preventDefault());
  canvas.addEventListener("dragstart", event => event.preventDefault());
  canvas.addEventListener("selectstart", event => event.preventDefault());
  document.addEventListener("touchmove", event => {
    if (event.target instanceof Element && event.target.closest("#world, #mobileControls")) {
      event.preventDefault();
    }
  }, { passive: false });

  updateViewport();
  updateFullscreen();
  updateControlsButton();
  if (!controls || !window.matchMedia("(pointer: coarse)").matches) {
    controlsButton.hidden = true;
  }
})();