// Keyboard + mouse input for Lanternfall Deep.

export function makeInput(handlers) {
  const input = { left: false, right: false, up: false, down: false, hold: false, recall: false };
  const keys = {
    ArrowLeft: "left", KeyA: "left",
    ArrowRight: "right", KeyD: "right",
    ArrowUp: "up", KeyW: "up",
    ArrowDown: "down", KeyS: "down",
  };
  addEventListener("keydown", (e) => {
    if (keys[e.code]) { input[keys[e.code]] = true; e.preventDefault(); }
    if (e.code === "Space" && !e.repeat) {
      input.hold = true;
      handlers.press();
      e.preventDefault();
    }
    if (e.code === "KeyR") { input.recall = true; handlers.restartKey(); }
    if (e.code === "KeyB") handlers.toggleShop();
    if (e.code === "KeyL") handlers.toggleLog();
    if (e.code === "KeyP") handlers.togglePause();
    if (e.code === "KeyM") handlers.toggleMute();
    if (e.code === "Escape") handlers.closeOverlay();
    if (["Digit1", "Digit2", "Digit3", "Digit4"].includes(e.code)) {
      handlers.buy(Number(e.code.slice(-1)) - 1);
    }
  });
  addEventListener("keyup", (e) => {
    if (keys[e.code]) input[keys[e.code]] = false;
    if (e.code === "Space") { input.hold = false; handlers.release(); }
    if (e.code === "KeyR") input.recall = false;
  });
  const canvas = document.getElementById("game");
  canvas.addEventListener("pointerdown", () => { input.hold = true; handlers.press(); });
  addEventListener("pointerup", () => {
    if (input.hold) { input.hold = false; handlers.release(); }
  });
  return input;
}
