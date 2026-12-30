(() => {
  "use strict";
  const root = document.getElementById("mobileControls");
  if (!root) return;

  const active = new Map();
  const keyFor = button => button.dataset.key;
  const keyEvent = (type, key) => {
    const event = new KeyboardEvent(type, {
      key,
      bubbles: true,
      cancelable: true
    });
    window.dispatchEvent(event);
  };

  function press(button, pointerId) {
    const key = keyFor(button);
    if (!key || active.has(pointerId)) return;
    const alreadyHeld = Array.from(active.values()).includes(key);
    active.set(pointerId, key);
    button.classList.add("pressed");
    if (!alreadyHeld) keyEvent("keydown", key);
    if (button.dataset.tap === "true") {
      window.setTimeout(() => release(pointerId), 65);
    }
  }

  function release(pointerId) {
    const key = active.get(pointerId);
    if (!key) return;
    active.delete(pointerId);
    const stillHeld = Array.from(active.values()).includes(key);
    if (!stillHeld) keyEvent("keyup", key);
    root.querySelectorAll("[data-key]").forEach(button => {
      if (button.dataset.key === key &&
          !Array.from(active.values()).includes(key)) {
        button.classList.remove("pressed");
      }
    });
  }

  root.querySelectorAll("[data-key]").forEach(button => {
    button.addEventListener("contextmenu", event => event.preventDefault());
    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
      press(button, event.pointerId);
      if (navigator.vibrate && button.dataset.tap === "true") navigator.vibrate(10);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => {
      button.addEventListener(type, event => {
        event.preventDefault();
        release(event.pointerId);
      });
    });
  });

  window.addEventListener("blur", () => {
    for (const pointerId of Array.from(active.keys())) release(pointerId);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      for (const pointerId of Array.from(active.keys())) release(pointerId);
    }
  });

  function releaseAll() {
    for (const pointerId of Array.from(active.keys())) release(pointerId);
    root.querySelectorAll(".pressed").forEach(button => button.classList.remove("pressed"));
  }

  window.MobileControls = { releaseAll };
  window.addEventListener("pagehide", releaseAll);
  root.addEventListener("selectstart", event => event.preventDefault());
  root.setAttribute("aria-label", "Controles de toque do jogo");
})();
