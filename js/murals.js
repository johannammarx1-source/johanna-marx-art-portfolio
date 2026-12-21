(function () {
  const lightbox = document.querySelector("#mural-lightbox");
  if (!lightbox || !window.MURALS) return;

  const murals = window.MURALS;
  let lastFocus = null;
  let originEl = null;
  let closing = false;
  let progressObserver = null;

  const titleEl = lightbox.querySelector("#mural-lightbox-title");
  const metaEl = lightbox.querySelector("#mural-lightbox-meta");
  const descEl = lightbox.querySelector("#mural-lightbox-description");
  const figureEl = lightbox.querySelector("#mural-lightbox-figure");
  const progressEl = lightbox.querySelector("#mural-lightbox-progress");
  const closeBtn = lightbox.querySelector(".lightbox-close");

  function progressMarkup(item) {
    if (item.image) {
      return `<img src="${item.image}" alt="${item.caption}">`;
    }
    return `<div class="placeholder" aria-hidden="true"></div>`;
  }

  function revealProgress() {
    if (progressObserver) progressObserver.disconnect();
    const items = [...progressEl.querySelectorAll(".mural-progress-item")];
    const reduced = window.PortfolioMotion && window.PortfolioMotion.reduced();
    if (reduced || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const dialog = lightbox.querySelector(".lightbox-dialog");
    progressObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const item = entry.target;
          const index = items.indexOf(item);
          item.style.transitionDelay = `${Math.min(index, 5) * 80}ms`;
          item.classList.add("is-visible");
          progressObserver.unobserve(item);
        });
      },
      { root: dialog, threshold: 0.22 }
    );
    items.forEach((item) => progressObserver.observe(item));
  }

  function openMural(id, origin) {
    const mural = murals.find((item) => item.id === id);
    if (!mural || closing) return;

    originEl = origin || originEl;
    lastFocus = document.activeElement;
    titleEl.textContent = mural.title;
    metaEl.textContent = `${mural.place} · ${mural.date} · ${mural.dimensions}`;
    descEl.textContent = mural.description;
    figureEl.innerHTML = `<img src="${mural.image}" alt="${mural.title} mural">`;
    progressEl.innerHTML = (mural.progress || [])
      .map(
        (item) => `
          <figure class="mural-progress-item">
            ${progressMarkup(item)}
            <figcaption>${item.caption}</figcaption>
          </figure>
        `
      )
      .join("");

    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (window.PortfolioMotion) window.PortfolioMotion.open(lightbox, originEl);
    else lightbox.classList.add("is-open");
    revealProgress();
    closeBtn.focus();
  }

  function closeMural() {
    if (lightbox.hidden || closing) return;
    closing = true;
    if (progressObserver) progressObserver.disconnect();
    const finish = () => {
      lightbox.hidden = true;
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
      closing = false;
      if (lastFocus) lastFocus.focus();
    };
    if (window.PortfolioMotion) window.PortfolioMotion.close(lightbox, originEl, finish);
    else finish();
  }

  document.querySelectorAll("[data-mural]").forEach((button) => {
    button.addEventListener("click", () => {
      const row = button.closest(".mural-row");
      const origin = (row && row.querySelector(".mural-media")) || button;
      openMural(button.dataset.mural, origin);
    });
  });

  closeBtn.addEventListener("click", closeMural);
  lightbox.querySelector(".lightbox-backdrop").addEventListener("click", closeMural);

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeMural();
  });
})();
