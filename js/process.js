(function () {
  const pins = [...document.querySelectorAll(".story-pin")];
  const header = document.querySelector(".site-header");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function headerHeight() {
    return header ? header.offsetHeight : 0;
  }

  function syncHeader() {
    document.documentElement.style.setProperty("--story-top", `${headerHeight()}px`);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function setStage(pin, text) {
    const stage = pin.querySelector("[data-stage]");
    if (stage && text) stage.textContent = text;
  }

  function updatePin(pin) {
    const steps = Number(pin.dataset.steps || 1);
    const frame = pin.querySelector(".story-frame");
    if (!frame) return;

    if (reduced.matches) {
      pin.dataset.step = String(steps - 1);
      pin.style.setProperty("--progress", "1");
      return;
    }

    const top = headerHeight();
    const rect = pin.getBoundingClientRect();
    const travel = Math.max(pin.offsetHeight - frame.offsetHeight, 1);
    const progress = clamp((top - rect.top) / travel, 0, 1);
    const step = Math.min(steps - 1, Math.floor(progress * steps));
    pin.dataset.step = String(step);
    pin.style.setProperty("--progress", progress.toFixed(3));

    const cards = [...pin.querySelectorAll(".talk-stack-card")];
    if (cards.length) {
      const peelSteps = Math.max(cards.length - 1, 1);
      cards.forEach((card, index) => {
        const peel = clamp(progress * peelSteps - index, 0, 1);
        card.style.setProperty("--peel", peel.toFixed(3));
      });
      let active = cards.length - 1;
      for (let index = 0; index < cards.length; index += 1) {
        const peel = clamp(progress * peelSteps - index, 0, 1);
        if (peel < 0.55) {
          active = index;
          break;
        }
      }
      setStage(pin, cards[active] && cards[active].dataset.stage);
    }

    if (pin.id === "story-waves") {
      setStage(pin, step === 0 ? "Adults, most of the day: beta" : "Kids linger in alpha and theta");
    }

    const twilightStage = pin.id === "story-twilight" && pin.querySelector("[data-stage]");
    if (twilightStage) {
      twilightStage.textContent = step === 0 ? "Falling asleep · hypnagogic" : "Waking up · hypnopompic";
    }

    const meditationStage = pin.id === "story-meditation" && pin.querySelector("[data-stage]");
    if (meditationStage) {
      meditationStage.textContent = [
        "The Invisible Man, in Madrid",
        "A nap with a key",
        "Sketches and shots from the film",
      ][step];
    }

    const lucidStage = pin.id === "story-lucid" && pin.querySelector("[data-stage]");
    if (lucidStage) {
      lucidStage.textContent = step === 0 ? "A dream I could move through" : "The Perfectionist Angel";
    }
  }

  function update() {
    pins.forEach(updatePin);
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  }

  syncHeader();
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    syncHeader();
    update();
  });
  reduced.addEventListener("change", update);
})();
