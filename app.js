/* ==========================================================================
   IRON CULT FITNESS — Static One-Page Sales Demo
   Zero dependencies. Lightweight vanilla JS.
   Edit CONFIG below to customize WhatsApp number, email & social links.
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     CONFIG — Replace placeholders with real business details before launch
     ------------------------------------------------------------------------ */
  const CONFIG = {
    brandName: "IRON CULT FITNESS",
    // Configurable placeholder WhatsApp number (international format, digits only)
    // Demo placeholder — replace with client's actual WhatsApp Business number
    whatsappNumber: "919800000000",
    defaultMessage:
      "Hi IRON CULT FITNESS! I visited your website and would like to know more about memberships and a gym visit."
  };

  /* ------------------------------------------------------------------------
     WHATSAPP URL BUILDER
     ------------------------------------------------------------------------ */
  function buildWhatsAppUrl(message) {
    const text = encodeURIComponent(message || CONFIG.defaultMessage);
    return `https://wa.me/${CONFIG.whatsappNumber}?text=${text}`;
  }

  // Hydrate all [data-wa-message] and [data-wa-plan] links/buttons
  document.querySelectorAll("[data-wa-message], [data-wa-plan]").forEach((el) => {
    const msg = el.getAttribute("data-wa-message");
    const plan = el.getAttribute("data-wa-plan");
    const fullMsg = plan
      ? `Hi ${CONFIG.brandName}! I'm interested in the ${plan} membership plan. Please share joining details and available timings.`
      : msg || CONFIG.defaultMessage;

    if (el.tagName === "A") {
      el.setAttribute("href", buildWhatsAppUrl(fullMsg));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    } else {
      el.addEventListener("click", () => {
        window.open(buildWhatsAppUrl(fullMsg), "_blank", "noopener,noreferrer");
      });
    }
  });

  /* ------------------------------------------------------------------------
     STICKY HEADER, SCROLL PROGRESS & ACTIVE SECTION HIGHLIGHT
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => {
      const target = link.getAttribute("href");
      return target && target.startsWith("#") ? document.querySelector(target) : null;
    })
    .filter(Boolean);

  let ticking = false;

  function updateOnScroll() {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 24);

    if (progressBar) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (y / maxScroll) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    }

    // Active navigation link tracking (single active link, handles footer #contact)
    let currentId = "home";
    const nearBottom =
      window.innerHeight + y >= document.documentElement.scrollHeight - 80;

    if (nearBottom) {
      currentId = "contact";
    } else if (y > 80) {
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 180) {
          currentId = sec.id;
        }
      }
    }

    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateOnScroll();

  /* ------------------------------------------------------------------------
     MOBILE HAMBURGER NAVIGATION
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  function setMenuOpen(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("no-scroll", open);
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      setMenuOpen(!mobileMenu.classList.contains("is-open"));
    });

    // Close menu on link or button click inside drawer
    mobileMenu.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => setMenuOpen(false));
    });

    // Close menu on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    // Close automatically when resizing past mobile breakpoint
    window.addEventListener("resize", () => {
      if (window.innerWidth > 960 && mobileMenu.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     SMOOTH SCROLL (with fixed header offset fallback)
     ------------------------------------------------------------------------ */
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start"
      });
      if (history.pushState) {
        history.pushState(null, "", id);
      }
    });
  });

  /* ------------------------------------------------------------------------
     LIGHTWEIGHT INTERSECTION REVEAL ANIMATIONS
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     QUICK ENQUIRY MODAL (Optional instant WhatsApp preview message)
     ------------------------------------------------------------------------ */
  const modal = document.getElementById("enquiry-modal");
  const modalClose = document.getElementById("enquiry-modal-close");
  const modalPlanTitle = document.getElementById("enquiry-plan-name");
  const modalForm = document.getElementById("enquiry-form");
  const modalNameInput = document.getElementById("enquiry-name");
  const modalGoalSelect = document.getElementById("enquiry-goal");
  const modalNote = document.getElementById("enquiry-demo-note");

  let activePlan = "General Membership";
  let lastTrigger = null;

  function openEnquiryModal(planLabel) {
    if (!modal) return;
    lastTrigger = document.activeElement;
    activePlan = planLabel || "General Membership";
    if (modalPlanTitle) modalPlanTitle.textContent = activePlan;
    modal.hidden = false;
    document.body.classList.add("no-scroll");
    if (modalNameInput) modalNameInput.focus();
  }

  function closeEnquiryModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll("[data-open-enquiry]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openEnquiryModal(btn.getAttribute("data-open-enquiry"));
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeEnquiryModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeEnquiryModal();
    });
    document.addEventListener("keydown", (e) => {
      if (modal.hidden) return;
      if (e.key === "Escape") {
        closeEnquiryModal();
        return;
      }
      // Keep keyboard focus trapped inside the open dialog
      if (e.key === "Tab") {
        const focusables = modal.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  if (modalForm) {
    modalForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = modalNameInput ? modalNameInput.value.trim() : "";
      const goal = modalGoalSelect ? modalGoalSelect.value : "Strength & Fitness";
      const composed = `Hi ${CONFIG.brandName}!${name ? ` My name is ${name}.` : ""} I'm interested in ${activePlan} and my primary goal is ${goal}. Please share timings and trial details.`;
      window.open(buildWhatsAppUrl(composed), "_blank", "noopener,noreferrer");
      if (modalNote) {
        modalNote.textContent = "WhatsApp opened with your pre-filled enquiry (placeholder number).";
      }
      setTimeout(closeEnquiryModal, 600);
    });
  }
})();
