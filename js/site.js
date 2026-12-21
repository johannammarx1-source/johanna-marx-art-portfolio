(function () {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#site-nav");
  const page = document.body.dataset.page;

  if (page) {
    document.querySelectorAll(".site-nav a").forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (href.replace(".html", "") === page || (page === "home" && href === "index.html")) {
        link.setAttribute("aria-current", "page");
      }
    });
  }

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  const homeSections = document.querySelectorAll(".home-sections .section");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (homeSections.length && !reducedMotion && "IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-inview");
          sectionObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    homeSections.forEach((section) => {
      const top = section.getBoundingClientRect().top;
      if (top < window.innerHeight * 0.9) {
        section.classList.add("is-inview");
        return;
      }
      section.classList.add("await-inview");
      sectionObserver.observe(section);
    });
  }

  const revealItems = document.querySelectorAll(".reveal");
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
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const form = document.querySelector("#contact-form");
  const status = document.querySelector("#form-status");
  if (form && status) {
    const submitBtn = form.querySelector(".contact-submit");
    let submitted = false;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      status.textContent = "";
      status.classList.remove("is-error", "is-success");

      if (!form.reportValidity()) return;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
        submitBtn.classList.remove("is-submitted");
      }

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        const data = await response.json().catch(() => ({}));

        if (response.ok) {
          form.reset();
          submitted = true;
          status.textContent = "Thanks. Your message was sent.";
          status.classList.add("is-success");
          if (submitBtn) {
            submitBtn.textContent = "Submitted";
            submitBtn.classList.add("is-submitted");
          }
          return;
        }

        const fieldError = Array.isArray(data.errors) && data.errors[0] && data.errors[0].message;
        status.textContent = fieldError || "Something went wrong. Please try again, or use the email above.";
        status.classList.add("is-error");
      } catch (error) {
        status.textContent = "Something went wrong. Please try again, or use the email above.";
        status.classList.add("is-error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          if (!submitted) submitBtn.textContent = "Submit";
        }
      }
    });
  }
})();
