(function () {
  const lightbox = document.querySelector("#mural-lightbox");
  if (!lightbox || !window.MURALS) return;

  const murals = window.MURALS;
  let lastFocus = null;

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

  function openMural(id) {
    const mural = murals.find((item) => item.id === id);
    if (!mural) return;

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
    closeBtn.focus();
  }

  function closeMural() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll("[data-mural]").forEach((button) => {
    button.addEventListener("click", () => openMural(button.dataset.mural));
  });

  closeBtn.addEventListener("click", closeMural);
  lightbox.querySelector(".lightbox-backdrop").addEventListener("click", closeMural);

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeMural();
  });
})();
