(function () {
  const lightbox = document.querySelector("#mural-lightbox");
  if (!lightbox || !window.MURALS) return;

  const murals = window.MURALS;
  let lastFocus = null;
  let originEl = null;
  let closing = false;
  let processScroll = null;

  const titleEl = lightbox.querySelector("#mural-lightbox-title");
  const metaEl = lightbox.querySelector("#mural-lightbox-meta");
  const descEl = lightbox.querySelector("#mural-lightbox-description");
  const museEl = lightbox.querySelector("#mural-lightbox-muse");
  const figureEl = lightbox.querySelector("#mural-lightbox-figure");
  const progressEl = lightbox.querySelector("#mural-lightbox-progress");
  const scrollCue = lightbox.querySelector(".lightbox-scroll-cue");
  const dialogEl = lightbox.querySelector(".lightbox-dialog");
  const closeBtn = lightbox.querySelector(".lightbox-close");

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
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

  function renderProgress(steps) {
    if (!steps || !steps.length) return "";
    return `
      <section class="frog-process">
        ${groupProcess(steps)
          .map((group, index) => {
            if (group.type === "video") {
              const step = group.step;
              return `
                <figure class="frog-step" data-stage="${escapeHtml(step.stage || step.caption || "")}">
                  <video muted playsinline loop preload="metadata" poster="${escapeHtml(step.poster)}" aria-label="${escapeHtml(step.caption || "Process video")}">
                    <source src="${escapeHtml(step.video)}" type="video/mp4">
                  </video>
                  <figcaption>${escapeHtml(step.caption || "")}</figcaption>
                </figure>
              `;
            }
            return photoStackMarkup(group.photos, index === 0 ? "Progress" : "");
          })
          .join("")}
      </section>
    `;
  }

  function renderMuse(mural) {
    const muse = mural.muse;
    if (!muse || !museEl) {
      if (museEl) {
        museEl.hidden = true;
        museEl.innerHTML = "";
      }
      return;
    }
    museEl.innerHTML = `
      <a class="muse-card" href="${escapeHtml(muse.href)}" target="_blank" rel="noopener noreferrer">
        <img class="muse-photo" src="${escapeHtml(muse.image || mural.image)}" alt="">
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

  function renderFigure(mural) {
    if (mural.featuredVideo) {
      const clip = mural.featuredVideo;
      figureEl.innerHTML = `
        <video muted playsinline loop preload="metadata" poster="${escapeHtml(clip.poster || mural.image)}" aria-label="${escapeHtml(clip.label || mural.title)}">
          <source src="${escapeHtml(clip.video)}" type="video/mp4">
        </video>
      `;
      return;
    }
    figureEl.innerHTML = `<img src="${escapeHtml(mural.image)}" alt="${escapeHtml(mural.title)} mural">`;
  }

  function bindLightboxMotion() {
    const dialog = dialogEl;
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
        if (stageEl) {
          const stackVisible = rect.bottom > dialogRect.top + 72 && rect.top < dialogRect.bottom - 80;
          stageEl.hidden = !stackVisible;
          if (stackVisible && cards[active]) stageEl.textContent = cards[active].dataset.stage;
        }
      });
    };

    const updateHint = () => {
      if (!scrollCue) return;
      const remaining = dialog.scrollHeight - dialog.clientHeight - dialog.scrollTop;
      const canScroll = dialog.scrollHeight > dialog.clientHeight + 12;
      scrollCue.hidden = !canScroll || remaining <= 16;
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
      lightbox.querySelectorAll("video").forEach((video) => observer.observe(video));
      lightbox.querySelectorAll(".frog-step").forEach((step) => step.classList.add("is-visible"));
    }

    processScroll = { dialog, update, observer };
    requestAnimationFrame(update);
  }

  function openMural(id, origin) {
    const mural = murals.find((item) => item.id === id);
    if (!mural || closing) return;

    originEl = origin || originEl;
    lastFocus = document.activeElement;
    titleEl.textContent = mural.title;
    metaEl.textContent = `${mural.place} · ${mural.date} · ${mural.dimensions}`;
    descEl.textContent = mural.description;
    renderMuse(mural);
    renderFigure(mural);
    progressEl.innerHTML = renderProgress(mural.progress || []);

    lightbox.hidden = false;
    dialogEl.scrollTop = 0;
    document.body.style.overflow = "hidden";
    if (window.PortfolioMotion) window.PortfolioMotion.open(lightbox, originEl);
    else lightbox.classList.add("is-open");
    bindLightboxMotion();
    closeBtn.focus();
  }

  function closeMural() {
    if (lightbox.hidden || closing) return;
    closing = true;
    lightbox.querySelectorAll("video").forEach((video) => video.pause());
    if (processScroll) {
      processScroll.dialog.removeEventListener("scroll", processScroll.update);
      if (processScroll.observer) processScroll.observer.disconnect();
      processScroll = null;
    }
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

  if (scrollCue) {
    scrollCue.addEventListener("click", () => {
      dialogEl.scrollBy({ top: dialogEl.clientHeight * 0.72, behavior: "smooth" });
    });
  }

  closeBtn.addEventListener("click", closeMural);
  lightbox.querySelector(".lightbox-backdrop").addEventListener("click", closeMural);

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeMural();
  });
})();
