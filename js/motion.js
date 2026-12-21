(function () {
  function reduced() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function setFrom(dialog, origin) {
    const to = dialog.getBoundingClientRect();
    let x = 0;
    let y = 14;
    if (origin) {
      const from = origin.getBoundingClientRect();
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top + from.height / 2 - (to.top + to.height / 2);
      x = Math.max(-140, Math.min(140, dx * 0.42));
      y = Math.max(-140, Math.min(140, dy * 0.42));
    }
    dialog.style.setProperty("--lb-x", `${x}px`);
    dialog.style.setProperty("--lb-y", `${y}px`);
  }

  function open(lightbox, origin) {
    const dialog = lightbox.querySelector(".lightbox-dialog");
    if (!dialog || reduced()) {
      lightbox.classList.add("is-open");
      return;
    }
    lightbox.classList.remove("is-open");
    setFrom(dialog, origin);
    void dialog.offsetWidth;
    requestAnimationFrame(() => {
      lightbox.classList.add("is-open");
    });
  }

  function close(lightbox, origin, done) {
    const dialog = lightbox.querySelector(".lightbox-dialog");
    if (!dialog || reduced() || !lightbox.classList.contains("is-open")) {
      lightbox.classList.remove("is-open");
      done();
      return;
    }

    setFrom(dialog, origin);
    lightbox.classList.remove("is-open");

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      dialog.removeEventListener("transitionend", onEnd);
      done();
    };
    const onEnd = (event) => {
      if (event.target !== dialog) return;
      if (event.propertyName !== "transform" && event.propertyName !== "opacity") return;
      finish();
    };
    dialog.addEventListener("transitionend", onEnd);
    window.setTimeout(finish, 520);
  }

  window.PortfolioMotion = { open, close, reduced };
})();
