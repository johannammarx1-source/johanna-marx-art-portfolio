(function () {
  const gallery = document.querySelector("#fine-art-gallery");
  const lightbox = document.querySelector("#lightbox");
  if (!gallery || !lightbox || !window.ARTWORKS) return;

  const years = [2026, 2025, 2024];
  const artworks = window.ARTWORKS;
  let currentIndex = 0;
  let lastFocus = null;
  let originEl = null;
  let closing = false;

  const titleEl = lightbox.querySelector("#lightbox-title");
  const metaEl = lightbox.querySelector("#lightbox-meta");
  const descEl = lightbox.querySelector("#lightbox-description");
  const videosEl = lightbox.querySelector("#lightbox-videos");
  const poemEl = lightbox.querySelector("#lightbox-poem");
  const inspirationEl = lightbox.querySelector("#lightbox-inspiration");
  const inspirationTextEl = lightbox.querySelector("#lightbox-inspiration-text");
  const figureEl = lightbox.querySelector("#lightbox-figure");
  const sketchesEl = lightbox.querySelector("#lightbox-sketches");
  const storiesEl = lightbox.querySelector("#lightbox-stories");
  const processEl = lightbox.querySelector("#lightbox-process");
  let processScroll = null;
  const closeBtn = lightbox.querySelector(".lightbox-close");
  const prevBtn = lightbox.querySelector("[data-lightbox-prev]");
  const nextBtn = lightbox.querySelector("[data-lightbox-next]");

  const placeholderShapes = ["portrait", "landscape", "tall", "wide", "portrait", "landscape", "square"];

  function placeholderShape(artwork, indexInYear) {
    return artwork.shape || placeholderShapes[indexInYear % placeholderShapes.length];
  }

  function mediaMarkup(artwork, indexInYear) {
    if (artwork.image) {
      return `<img src="${artwork.image}" alt="${artwork.title}">`;
    }
    return `<div class="placeholder ${placeholderShape(artwork, indexInYear)}" aria-hidden="true"></div>`;
  }

  function renderGallery() {
    gallery.innerHTML = years
      .map((year) => {
        const pieces = artworks.filter((artwork) => artwork.year === year);
        const cards = pieces
          .map((artwork, indexInYear) => {
            const index = artworks.indexOf(artwork);
            return `
              <button class="art-card" type="button" data-index="${index}" aria-label="${artwork.title}">
                <div class="art-media reveal">
                  ${mediaMarkup(artwork, indexInYear)}
                  <div class="art-overlay">
                    <strong>${artwork.title}</strong>
                    <span>${artwork.media}</span>
                    <span>${artwork.date}</span>
                  </div>
                </div>
              </button>
            `;
          })
          .join("");
        return `<section class="year-block"><h2>${year}</h2><div class="art-grid">${cards}</div></section>`;
      })
      .join("");
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function setTextWithItalics(element, text, italics) {
    const phrases = italics || [];
    const paragraphs = Array.isArray(text) ? text : [text];
    element.innerHTML = paragraphs
      .map((paragraph) => {
        let html = escapeHtml(paragraph);
        phrases.forEach((phrase) => {
          const safe = escapeHtml(phrase);
          html = html.replaceAll(safe, `<em>${safe}</em>`);
        });
        return `<p>${html}</p>`;
      })
      .join("");
  }

  function renderVideos(videos) {
    if (!videos || !videos.length) {
      videosEl.hidden = true;
      videosEl.innerHTML = "";
      return;
    }
    videosEl.innerHTML = videos
      .map(
        (video) => `
          <article class="process-video">
            <a class="process-video-thumb" href="${escapeHtml(video.href)}" target="_blank" rel="noopener noreferrer">
              <img src="${escapeHtml(video.image)}" alt="">
            </a>
            <div class="process-video-copy">
              <p>${escapeHtml(video.text)}</p>
              <a class="btn process-video-btn" href="${escapeHtml(video.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(video.button)}</a>
            </div>
          </article>
        `
      )
      .join("");
    videosEl.hidden = false;
  }

  function renderPoem(poem) {
    if (!poem) {
      poemEl.hidden = true;
      poemEl.innerHTML = "";
      return;
    }
    const stanzas = (poem.stanzas || [])
      .map((lines) => `<p>${lines.map((line) => escapeHtml(line)).join("<br>")}</p>`)
      .join("");
    poemEl.innerHTML = `
      <h3>${escapeHtml(poem.title)}</h3>
      <p class="poem-dedication"><em>${escapeHtml(poem.dedication).replaceAll("\n", "<br>")}</em></p>
      ${stanzas}
      <p class="poem-note">${escapeHtml(poem.note).replaceAll("The Cave", "<em>The Cave</em>")}</p>
    `;
    poemEl.hidden = false;
  }

  function renderProcess(steps) {
    if (processScroll) {
      processScroll.dialog.removeEventListener("scroll", processScroll.update);
      processScroll = null;
    }
    if (!steps || !steps.length) {
      processEl.innerHTML = "";
      return;
    }

    const stack = steps.slice(0, 3);
    const rest = steps.slice(3);
    processEl.innerHTML = `
      <section class="frog-process">
        <p class="frog-process-kicker">How it came together</p>
        <p class="frog-stage" id="frog-stage">${escapeHtml(stack[0].stage)}</p>
        <div class="frog-stack">
          <div class="frog-stack-sticky">
            ${stack
              .map(
                (step, index) => `
                  <figure class="frog-stack-card" data-stage="${escapeHtml(step.stage)}" style="--tilt:${index === 0 ? -5 : index === 1 ? 4 : -2}; --order:${index}">
                    <img src="${escapeHtml(step.image)}" alt="${escapeHtml(step.caption)}">
                    <figcaption>${escapeHtml(step.caption)}</figcaption>
                  </figure>
                `
              )
              .join("")}
          </div>
        </div>
        ${rest
          .map((step, index) => {
            const media =
              step.type === "video"
                ? `<video controls playsinline preload="metadata" poster="${escapeHtml(step.poster)}">
                     <source src="${escapeHtml(step.video)}" type="video/mp4">
                   </video>`
                : `<img src="${escapeHtml(step.image)}" alt="${escapeHtml(step.caption)}">`;
            return `
              <figure class="frog-step${index === 3 ? " frog-step-overlap" : ""}" data-stage="${escapeHtml(step.stage)}">
                ${media}
                <figcaption>${escapeHtml(step.caption)}</figcaption>
              </figure>
            `;
          })
          .join("")}
      </section>
    `;

    const dialog = lightbox.querySelector(".lightbox-dialog");
    const stackEl = processEl.querySelector(".frog-stack");
    const cards = [...processEl.querySelectorAll(".frog-stack-card")];
    const stageEl = processEl.querySelector("#frog-stage");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const update = () => {
      if (!stackEl) return;
      const rect = stackEl.getBoundingClientRect();
      const dialogRect = dialog.getBoundingClientRect();
      const travel = Math.max(stackEl.offsetHeight - dialog.clientHeight * 0.55, 1);
      const progress = Math.min(1, Math.max(0, (dialogRect.top + 36 - rect.top) / travel));
      cards.forEach((card, index) => {
        const peel = reduced ? 0 : Math.min(1, Math.max(0, progress * cards.length - index));
        card.style.setProperty("--peel", peel.toFixed(3));
      });
      const active = Math.min(cards.length - 1, Math.floor(progress * cards.length));
      if (stageEl && cards[active]) stageEl.textContent = cards[active].dataset.stage;
    };

    dialog.addEventListener("scroll", update, { passive: true });
    processScroll = { dialog, update };
    update();

    if (!reduced && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            if (stageEl) stageEl.textContent = entry.target.dataset.stage;
            observer.unobserve(entry.target);
          });
        },
        { root: dialog, threshold: 0.35 }
      );
      processEl.querySelectorAll(".frog-step").forEach((step) => observer.observe(step));
    } else {
      processEl.querySelectorAll(".frog-step").forEach((step) => step.classList.add("is-visible"));
    }
  }

  function renderLightbox(index) {
    const artwork = artworks[index];
    currentIndex = index;
    titleEl.textContent = artwork.title;
    const meta = [artwork.media, artwork.date, artwork.dimensions || "##in x ##in"];
    if (artwork.status) meta.push(artwork.status);
    metaEl.textContent = meta.join(" · ");
    const hasDescription = Array.isArray(artwork.description)
      ? artwork.description.length > 0
      : Boolean(artwork.description);
    descEl.hidden = !hasDescription;
    if (hasDescription) setTextWithItalics(descEl, artwork.description, artwork.italics);
    else descEl.innerHTML = "";
    renderVideos(artwork.videos);
    renderPoem(artwork.poem);
    if (artwork.inspiration) {
      inspirationTextEl.textContent = artwork.inspiration;
      inspirationEl.hidden = false;
    } else {
      inspirationTextEl.textContent = "";
      inspirationEl.hidden = true;
    }
    const yearPieces = artworks.filter((piece) => piece.year === artwork.year);
    figureEl.innerHTML = mediaMarkup(artwork, yearPieces.indexOf(artwork));

    const stories = artwork.stories || [];
    storiesEl.innerHTML = stories.length
      ? `<div class="story-grid">${stories
          .map(
            (story) => `
              <a class="story-card" href="${story.href}" target="_blank" rel="noopener noreferrer">
                <img src="${story.image}" alt="${story.item}: ${story.title}">
                <span>${story.item}</span>
                <strong>${story.title}</strong>
              </a>
            `
          )
          .join("")}</div>`
      : "";

    renderProcess(artwork.process);

    const sketches = artwork.sketches || [];
    sketchesEl.innerHTML = sketches
      .map(
        (sketch) => `
          <figure class="sketch-block">
            <img src="${sketch.image}" alt="${sketch.caption}">
            <figcaption>${sketch.caption}</figcaption>
          </figure>
        `
      )
      .join("");
  }

  function openLightbox(index, origin) {
    if (closing) return;
    originEl = origin || originEl;
    lastFocus = document.activeElement;
    renderLightbox(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (window.PortfolioMotion) window.PortfolioMotion.open(lightbox, originEl);
    else lightbox.classList.add("is-open");
    closeBtn.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden || closing) return;
    closing = true;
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

  function step(delta) {
    const next = (currentIndex + delta + artworks.length) % artworks.length;
    renderLightbox(next);
  }

  renderGallery();

  gallery.addEventListener("click", (event) => {
    const card = event.target.closest("[data-index]");
    if (!card) return;
    openLightbox(Number(card.dataset.index), card);
  });

  closeBtn.addEventListener("click", closeLightbox);
  prevBtn.addEventListener("click", () => step(-1));
  nextBtn.addEventListener("click", () => step(1));
  lightbox.querySelector(".lightbox-backdrop").addEventListener("click", closeLightbox);

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  });

  const revealItems = gallery.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }
})();
