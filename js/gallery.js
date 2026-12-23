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
  const companionEl = lightbox.querySelector("#lightbox-companion");
  const awardEl = lightbox.querySelector("#lightbox-award");
  const excerptEl = lightbox.querySelector("#lightbox-excerpt");
  const storyEl = lightbox.querySelector("#lightbox-story");
  const relatedEl = lightbox.querySelector("#lightbox-related");
  const museEl = lightbox.querySelector("#lightbox-muse");
  const videosEl = lightbox.querySelector("#lightbox-videos");
  const poemEl = lightbox.querySelector("#lightbox-poem");
  const inspirationEl = lightbox.querySelector("#lightbox-inspiration");
  const inspirationTextEl = lightbox.querySelector("#lightbox-inspiration-text");
  const figureEl = lightbox.querySelector("#lightbox-figure");
  const sketchesEl = lightbox.querySelector("#lightbox-sketches");
  const storiesEl = lightbox.querySelector("#lightbox-stories");
  const processEl = lightbox.querySelector("#lightbox-process");
  const scrollCue = lightbox.querySelector(".lightbox-scroll-cue");
  const dialogEl = lightbox.querySelector(".lightbox-dialog");
  let processScroll = null;
  let videoObserver = null;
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

  function italicize(text, italics) {
    let html = escapeHtml(text);
    (italics || []).forEach((phrase) => {
      const safe = escapeHtml(phrase).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      html = html.replace(new RegExp(`\\b${safe}\\b`, "g"), `<em>${phrase}</em>`);
    });
    return html;
  }

  function renderCompanion(artwork) {
    const companion = artwork.companion;
    if (!companion || !companionEl) {
      if (companionEl) {
        companionEl.hidden = true;
        companionEl.innerHTML = "";
      }
      return;
    }
    const index = artworks.findIndex((piece) => piece.id === companion.id);
    const image = `
      <img src="${escapeHtml(companion.image)}" alt="${escapeHtml(companion.alt || companion.caption || "")}">
    `;
    companionEl.innerHTML = `
      <figure class="photo-print companion-photo">
        ${
          index >= 0
            ? `<button type="button" data-companion-index="${index}" aria-label="Open ${escapeHtml(companion.caption || "related piece")}">${image}</button>`
            : image
        }
        <figcaption>${escapeHtml(companion.caption || "")}</figcaption>
      </figure>
    `;
    companionEl.hidden = false;
  }

  function renderAward(award) {
    if (!award || !awardEl) {
      if (awardEl) {
        awardEl.hidden = true;
        awardEl.innerHTML = "";
      }
      return;
    }
    awardEl.innerHTML = `
      <figure class="photo-print award-photo">
        <img src="${escapeHtml(award.image)}" alt="${escapeHtml(award.alt || "")}">
        <figcaption>${escapeHtml(award.caption || "")}</figcaption>
      </figure>
      <a class="award-link" href="${escapeHtml(award.href)}" target="_blank" rel="noopener noreferrer">
        <span class="award-seal" aria-hidden="true">1st</span>
        <span class="award-copy">
          <span class="award-kicker">${escapeHtml(award.kicker || "")}</span>
          <strong>${escapeHtml(award.title || "")}</strong>
          <span>${escapeHtml(award.text || "")}</span>
          <span class="btn award-btn">${escapeHtml(award.button || "View the event")}</span>
        </span>
      </a>
    `;
    awardEl.hidden = false;
  }

  function renderExcerpt(excerpt) {
    if (!excerpt || !excerptEl) {
      if (excerptEl) {
        excerptEl.hidden = true;
        excerptEl.innerHTML = "";
      }
      return;
    }
    excerptEl.innerHTML = `
      <p class="excerpt-label">${escapeHtml(excerpt.label || "Excerpt")}</p>
      ${(excerpt.paragraphs || [])
        .map((paragraph) => `<p>${italicize(paragraph, excerpt.italics)}</p>`)
        .join("")}
    `;
    excerptEl.hidden = false;
  }

  function renderStoryLink(story) {
    if (!story || !storyEl) {
      if (storyEl) {
        storyEl.hidden = true;
        storyEl.innerHTML = "";
      }
      return;
    }
    storyEl.innerHTML = `
      <a class="story-link-card" href="${escapeHtml(story.href)}" target="_blank" rel="noopener noreferrer">
        <img src="${escapeHtml(story.image)}" alt="${escapeHtml(story.alt || "")}">
        <span class="story-link-copy">
          <span class="story-link-kicker">
            <span class="story-link-mark" aria-hidden="true">
              <img src="images/icons/medium.png" alt="">
            </span>
            Medium
          </span>
          <strong>${escapeHtml(story.title)}</strong>
          <span>${escapeHtml(story.kicker || "Read the rest")}</span>
          <span class="btn story-link-btn">${escapeHtml(story.button || "Read the story")}</span>
        </span>
      </a>
    `;
    storyEl.hidden = false;
  }

  function renderRelated(artwork) {
    const related = artwork.related;
    if (!related || !relatedEl) {
      if (relatedEl) {
        relatedEl.hidden = true;
        relatedEl.innerHTML = "";
      }
      return;
    }
    const pieces = (related.ids || [])
      .map((id) => artworks.find((piece) => piece.id === id))
      .filter(Boolean);
    relatedEl.innerHTML = `
      <p class="related-kicker">${escapeHtml(related.note || "Related paintings")}</p>
      <div class="related-row">
        ${pieces
          .map((piece) => {
            const index = artworks.indexOf(piece);
            const current = piece.id === artwork.id;
            return `
              <button class="related-card${current ? " is-current" : ""}" type="button" data-related-index="${index}"${current ? ' aria-current="true"' : ""}>
                <img src="${escapeHtml(piece.image)}" alt="">
                <span>${escapeHtml(piece.title)}</span>
              </button>
            `;
          })
          .join("")}
      </div>
      <figure class="related-preview" hidden>
        <img alt="">
        <figcaption></figcaption>
      </figure>
    `;
    relatedEl.hidden = false;
  }

  function showRelatedPreview(card) {
    const preview = relatedEl.querySelector(".related-preview");
    if (!preview || !card) return;
    const image = card.querySelector("img");
    const title = card.querySelector("span");
    preview.querySelector("img").src = image.src;
    preview.querySelector("img").alt = title.textContent;
    preview.querySelector("figcaption").textContent = title.textContent;
    preview.hidden = false;
    preview.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function renderMuse(artwork) {
    const muse = artwork.muse;
    if (!muse) {
      museEl.hidden = true;
      museEl.innerHTML = "";
      return;
    }
    museEl.innerHTML = `
      <a class="muse-card" href="${escapeHtml(muse.href)}" target="_blank" rel="noopener noreferrer">
        <img class="muse-photo" src="${escapeHtml(artwork.image)}" alt="">
        <span class="muse-copy">
          <span class="muse-kicker">${escapeHtml(muse.note)}</span>
          <strong>${escapeHtml(muse.name)}</strong>
          <span class="muse-handle">
            <img src="images/icons/instagram.png" alt="">
            ${escapeHtml(muse.handle)}
          </span>
        </span>
      </a>
    `;
    museEl.hidden = false;
  }

  function renderReelStills(reel) {
    if (!reel || !reel.images || !reel.images.length) return false;
    const href = escapeHtml(reel.href);
    videosEl.innerHTML = `
      <div class="reel-stills">
        ${reel.images
          .map(
            (still, index) => `
              <a class="reel-still${index === 1 ? " reel-still-wide" : ""}" href="${href}" target="_blank" rel="noopener noreferrer">
                <img src="${escapeHtml(still.image)}" alt="${escapeHtml(still.alt || "")}">
              </a>
            `
          )
          .join("")}
      </div>
      <a class="reel-stills-link" href="${href}" target="_blank" rel="noopener noreferrer">
        <img src="images/icons/instagram.png" alt="">
        ${escapeHtml(reel.linkLabel || "Watch the reel on Instagram")}
      </a>
    `;
    videosEl.hidden = false;
    return true;
  }

  function renderVideos(videos, reel) {
    if (renderReelStills(reel)) return;
    if (!videos || !videos.length) {
      videosEl.hidden = true;
      videosEl.innerHTML = "";
      return;
    }
    videosEl.innerHTML = videos
      .map((video) => {
        if (video.kind === "instagram") {
          const exhibit = video.layout === "exhibit";
          return `
            <a class="reel-card${exhibit ? " reel-card-exhibit" : ""}" href="${escapeHtml(video.href)}" target="_blank" rel="noopener noreferrer">
              <span class="reel-thumb">
                <img src="${escapeHtml(video.image)}" alt="${escapeHtml(video.alt || "")}">
                ${exhibit ? '<span class="reel-play" aria-hidden="true"></span>' : ""}
              </span>
              <span class="reel-copy">
                <span class="reel-kicker">
                  <img src="images/icons/instagram.png" alt="">
                  Instagram
                </span>
                <strong>${escapeHtml(video.heading || "Watch the video")}</strong>
                <span>${escapeHtml(video.text)}</span>
                <span class="btn reel-btn">${escapeHtml(video.button)}</span>
              </span>
            </a>
          `;
        }
        return `
          <article class="process-video">
            <a class="process-video-thumb" href="${escapeHtml(video.href)}" target="_blank" rel="noopener noreferrer">
              <img src="${escapeHtml(video.image)}" alt="">
            </a>
            <div class="process-video-copy">
              <p>${escapeHtml(video.text)}</p>
              <a class="btn process-video-btn" href="${escapeHtml(video.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(video.button)}</a>
            </div>
          </article>
        `;
      })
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

  function photoCard(photo, index) {
    const tilt = index % 2 === 0 ? -4 : 3;
    return `
      <figure class="frog-stack-card" data-stage="${escapeHtml(photo.stage || photo.caption || "")}" style="--tilt:${tilt}; --order:${index}; --peel:0">
        <img src="${escapeHtml(photo.image)}" alt="${escapeHtml(photo.caption || "")}">
        <figcaption>${escapeHtml(photo.caption || "")}</figcaption>
      </figure>
    `;
  }

  function photoStackMarkup(photos, label) {
    if (!photos.length) return "";
    if (photos.length === 1) {
      const photo = photos[0];
      return `
        <figure class="photo-single photo-print">
          <img src="${escapeHtml(photo.image)}" alt="${escapeHtml(photo.caption || "")}">
          <figcaption>${escapeHtml(photo.caption || "")}</figcaption>
        </figure>
      `;
    }
    return `
      <section class="photo-stack-block">
        ${label ? `<p class="frog-process-kicker">${escapeHtml(label)}</p>` : ""}
        <p class="frog-stage">${escapeHtml(photos[0].stage || photos[0].caption || "")}</p>
        <div class="frog-stack" style="--stack-count:${photos.length}">
          <div class="frog-stack-sticky">
            ${photos.map((photo, index) => photoCard(photo, index)).join("")}
          </div>
        </div>
        <div class="frog-stack-end" aria-hidden="true"></div>
      </section>
    `;
  }

  function groupProcess(steps) {
    const groups = [];
    steps.forEach((step) => {
      if (step.type === "video") {
        groups.push({ type: "video", step });
        return;
      }
      const last = groups[groups.length - 1];
      if (last && last.type === "photos") last.photos.push(step);
      else groups.push({ type: "photos", photos: [step] });
    });
    return groups;
  }

  function renderProcess(steps) {
    if (!steps || !steps.length) return "";
    return `
      <section class="frog-process">
        ${groupProcess(steps)
          .map((group, index) => {
            if (group.type === "video") {
              const step = group.step;
              return `
                <figure class="frog-step" data-stage="${escapeHtml(step.stage || step.caption || "")}">
                  <video muted playsinline loop preload="metadata" poster="${escapeHtml(step.poster)}">
                    <source src="${escapeHtml(step.video)}" type="video/mp4">
                  </video>
                  <figcaption>${escapeHtml(step.caption || "")}</figcaption>
                </figure>
              `;
            }
            return photoStackMarkup(group.photos, index === 0 ? "How it came together" : "");
          })
          .join("")}
      </section>
    `;
  }

  function bindLightboxMotion() {
    const dialog = lightbox.querySelector(".lightbox-dialog");
    if (processScroll) {
      processScroll.dialog.removeEventListener("scroll", processScroll.update);
      if (processScroll.observer) processScroll.observer.disconnect();
      processScroll = null;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const updateStacks = () => {
      if (lightbox.hidden || dialog.clientHeight < 40) return;
      const dialogRect = dialog.getBoundingClientRect();
      lightbox.querySelectorAll(".frog-stack").forEach((stackEl) => {
        const cards = [...stackEl.querySelectorAll(".frog-stack-card")];
        const stageEl = stackEl.parentElement.querySelector(".frog-stage");
        const rect = stackEl.getBoundingClientRect();
        if (rect.top > dialogRect.bottom - 24) {
          cards.forEach((card) => card.style.setProperty("--peel", "0"));
          return;
        }
        const sticky = stackEl.querySelector(".frog-stack-sticky");
        const scrolled = dialogRect.top + 28 - rect.top;
        const release = dialogRect.top + 38 + (sticky ? sticky.offsetHeight : 0);
        const remaining = rect.bottom - release;
        const travel = Math.max(scrolled + remaining - 56, 1);
        const progress = Math.min(1, Math.max(0, scrolled / travel));
        const peelSteps = Math.max(cards.length - 1, 1);
        cards.forEach((card, index) => {
          const peel = reduced ? 0 : Math.min(1, Math.max(0, progress * peelSteps - index));
          card.style.setProperty("--peel", peel.toFixed(3));
        });
        const active = Math.min(cards.length - 1, Math.max(0, Math.round(progress * peelSteps)));
        if (stageEl && cards[active] && rect.top < dialogRect.bottom - 80) {
          stageEl.textContent = cards[active].dataset.stage;
        }
      });
    };

    const updateHint = () => {
      const hint = scrollCue;
      if (!hint) return;
      const remaining = dialog.scrollHeight - dialog.clientHeight - dialog.scrollTop;
      const canScroll = dialog.scrollHeight > dialog.clientHeight + 12;
      hint.hidden = !canScroll || remaining <= 16;
    };

    const update = () => {
      updateStacks();
      updateHint();
    };

    dialog.addEventListener("scroll", update, { passive: true });

    let observer = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const video = entry.target;
            if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
              video.muted = true;
              const play = video.play();
              if (play) play.catch(() => {});
            } else {
              video.pause();
            }
          });
        },
        { root: dialog, threshold: [0, 0.45, 0.7] }
      );
      lightbox.querySelectorAll(".frog-step video").forEach((video) => observer.observe(video));
      lightbox.querySelectorAll(".frog-step").forEach((step) => step.classList.add("is-visible"));
    }

    processScroll = { dialog, update, observer };
    requestAnimationFrame(update);
  }

  function renderLightbox(index) {
    const artwork = artworks[index];
    currentIndex = index;
    titleEl.textContent = artwork.title;
    const dimensions = artwork.dimensions === "" ? "" : artwork.dimensions || "##in x ##in";
    const meta = [artwork.media, artwork.date, dimensions].filter(Boolean);
    if (artwork.status) meta.push(artwork.status);
    metaEl.textContent = meta.join(" · ");
    const hasDescription = Array.isArray(artwork.description)
      ? artwork.description.length > 0
      : Boolean(artwork.description);
    descEl.hidden = !hasDescription;
    if (hasDescription) setTextWithItalics(descEl, artwork.description, artwork.italics);
    else descEl.innerHTML = "";
    renderCompanion(artwork);
    renderAward(artwork.award);
    renderExcerpt(artwork.excerpt);
    renderStoryLink(artwork.storyLink);
    renderRelated(artwork);
    renderMuse(artwork);
    renderVideos(artwork.videos, artwork.reelStills);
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
                <span class="btn story-card-btn">Watch the reel</span>
              </a>
            `
          )
          .join("")}</div>`
      : "";

    processEl.innerHTML = renderProcess(artwork.process);

    const sketches = artwork.sketches || [];
    sketchesEl.innerHTML = photoStackMarkup(sketches, sketches.length > 1 ? "Process" : "");
    bindLightboxMotion();
  }

  function openLightbox(index, origin) {
    if (closing) return;
    originEl = origin || originEl;
    lastFocus = document.activeElement;
    renderLightbox(index);
    lightbox.hidden = false;
    const dialog = lightbox.querySelector(".lightbox-dialog");
    dialog.scrollTop = 0;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      if (processScroll) processScroll.update();
    });
    if (window.PortfolioMotion) window.PortfolioMotion.open(lightbox, originEl);
    else lightbox.classList.add("is-open");
    closeBtn.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden || closing) return;
    closing = true;
    lightbox.querySelectorAll("video").forEach((video) => video.pause());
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
    dialogEl.scrollTop = 0;
    requestAnimationFrame(() => {
      if (processScroll) processScroll.update();
    });
  }

  renderGallery();

  gallery.addEventListener("click", (event) => {
    const card = event.target.closest("[data-index]");
    if (!card) return;
    openLightbox(Number(card.dataset.index), card);
  });

  if (scrollCue) {
    scrollCue.addEventListener("click", () => {
      dialogEl.scrollBy({ top: dialogEl.clientHeight * 0.72, behavior: "smooth" });
    });
  }

  companionEl.addEventListener("click", (event) => {
    const button = event.target.closest("[data-companion-index]");
    if (!button) return;
    const index = Number(button.dataset.companionIndex);
    if (!Number.isInteger(index) || index === currentIndex) return;
    renderLightbox(index);
    dialogEl.scrollTop = 0;
    requestAnimationFrame(() => {
      if (processScroll) processScroll.update();
    });
  });

  relatedEl.addEventListener("click", (event) => {
    const card = event.target.closest("[data-related-index]");
    if (!card) return;
    const index = Number(card.dataset.relatedIndex);
    if (index === currentIndex) return;
    renderLightbox(index);
    dialogEl.scrollTop = 0;
    requestAnimationFrame(() => {
      if (processScroll) processScroll.update();
    });
  });

  relatedEl.addEventListener("pointerover", (event) => {
    const card = event.target.closest("[data-related-index]");
    if (card) showRelatedPreview(card);
  });

  relatedEl.addEventListener("focusin", (event) => {
    const card = event.target.closest("[data-related-index]");
    if (card) showRelatedPreview(card);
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
