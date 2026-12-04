document.addEventListener("DOMContentLoaded", () => {
  /* =========================
     HELPERS
  ========================== */
  function getTranslation(path, lang = window.currentLang || "fr") {
    return path.split(".").reduce((obj, key) => obj?.[key], translations?.[lang]);
  }

  function setText(el, value) {
    if (el && value !== undefined) el.textContent = value;
  }

  /* =========================
     STATE
  ========================== */
  window.currentLang = localStorage.getItem("lang") || "fr";
  let theme = localStorage.getItem("theme") || "light";

  /* =========================
     ELEMENTS
  ========================== */
  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobileMenu");
  const closeMenu = document.getElementById("closeMenu");
  const themeBtn = document.getElementById("themeToggle");
  const langBtn = document.getElementById("langButton");
  const mobileThemeBtn = document.querySelector(".nav__toggle--theme.nav__toggle--mobile");
  const mobileLangBtn = document.querySelector(".nav__toggle--lang.nav__toggle--mobile");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const closeLightboxBtn = document.getElementById("closeBtn");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  /* =========================
     MOBILE MENU
  ========================== */
  function openMenu() {
    if (!mobileMenu) return;
    mobileMenu.hidden = false;
    hamburger?.setAttribute("aria-expanded", "true");
  }

  function closeMenuFn() {
    if (!mobileMenu) return;
    mobileMenu.hidden = true;
    hamburger?.setAttribute("aria-expanded", "false");
  }

  hamburger?.addEventListener("click", (e) => {
    e.stopPropagation();
    openMenu();
  });

  closeMenu?.addEventListener("click", closeMenuFn);

  document.querySelectorAll("#mobileMenu a").forEach((link) => {
    link.addEventListener("click", closeMenuFn);
  });

  /* =========================
     THEME
  ========================== */
  function applyTheme(mode) {
    document.body.classList.toggle("dark", mode === "dark");
    localStorage.setItem("theme", mode);
    theme = mode;
  }

  themeBtn?.addEventListener("click", () => applyTheme(theme === "light" ? "dark" : "light"));
  mobileThemeBtn?.addEventListener("click", () => applyTheme(theme === "light" ? "dark" : "light"));

  /* =========================
     LANGUAGE
  ========================== */
  function applyLanguage(lang) {
    window.currentLang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const value = getTranslation(el.dataset.i18n, lang);
      if (value !== undefined) el.innerHTML = value;
    });
    document.querySelectorAll("[data-placeholder]").forEach((el) => {
      const value = getTranslation(el.dataset.placeholder, lang);
      if (value) el.placeholder = value;
    });
    document.querySelectorAll(".lang-label").forEach(el => {
      el.textContent = lang.toUpperCase();
    });
    localStorage.setItem("lang", lang);
  }

  langBtn?.addEventListener("click", () => {
    applyLanguage(window.currentLang === "fr" ? "en" : "fr");
  });
  mobileLangBtn?.addEventListener("click", () => {
    applyLanguage(window.currentLang === "fr" ? "en" : "fr");
  });

  /* =========================
     CONTACT FORM
  ========================== */
  const contactForm = document.getElementById("contactForm");
  const contactMessage = document.getElementById("contactMessage");

  contactForm?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = contactForm.name.value.trim();
    const email = contactForm.email.value.trim();
    const subject = contactForm.subject.value.trim();
    const message = contactForm.message.value.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !subject || !message) {
      contactMessage.textContent = getTranslation("messages.emptyFields") || "Veuillez remplir tous les champs.";
      contactMessage.classList.add("show");
      return;
    }

    if (!emailRegex.test(email)) {
      contactMessage.textContent = getTranslation("messages.invalidEmail") || "Adresse email invalide.";
      contactMessage.classList.add("show");
      return;
    }

    const formData = new FormData(contactForm);
    formData.append("type", "contact");

    contactMessage.textContent = getTranslation("messages.loading") || "Envoi en cours…";
    contactMessage.classList.add("show");

    try {
      const res = await fetch(
        "https://script.google.com/macros/s/AKfycbxUZMQ-OZVPpEhJ3S612wfIkbQaX0Mns-5Nu3aKvkzMe6eG7UZP9VR9Wi2elzsZXXK3zw/exec",
        { method: "POST", body: formData }
      );
      const text = await res.text();

      if (res.ok && (text.includes("success") || text.trim() === "")) {
        contactMessage.textContent = getTranslation("messages.contactSuccess") || "Message envoyé avec succès.";
        contactForm.reset();
        setTimeout(() => contactMessage.classList.remove("show"), 4000);
      } else {
        contactMessage.textContent = getTranslation("messages.contactError") || "Erreur lors de l’envoi.";
      }
    } catch (err) {
      contactMessage.textContent = getTranslation("messages.contactError") || "Erreur lors de l’envoi.";
    }
  });

  /* =========================
     COVERFLOW + LIGHTBOX
  ========================== */
  const coverflowCards = document.querySelectorAll(".coverflow__card");
  const coverflowDots = document.querySelectorAll(".coverflow__dot");
  const coverflowPrev = document.getElementById("coverflowPrev");
  const coverflowNext = document.getElementById("coverflowNext");
  let coverflowIndex = 0;
  const coverflowTotal = coverflowCards.length;

  function updateCoverflow() {
    coverflowCards.forEach((card, index) => {
      card.className = "coverflow__card";
      const diff = (index - coverflowIndex + coverflowTotal) % coverflowTotal;
      if (diff === 0) card.classList.add("center");
      else if (diff === 1) card.classList.add("right-1");
      else if (diff === 2) card.classList.add("right-2");
      else if (diff === coverflowTotal - 1) card.classList.add("left-1");
      else if (diff === coverflowTotal - 2) card.classList.add("left-2");
    });
    coverflowDots.forEach((dot, i) => {
      dot.classList.toggle("coverflow__dot--active", i === coverflowIndex);
    });
  }

  function openLightbox(index) {
    const img = coverflowCards[index]?.querySelector("img");
    if (!img || !lightbox || !lightboxImg) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  coverflowCards.forEach((card, index) => {
    card.addEventListener("click", () => {
      coverflowIndex = index;
      updateCoverflow();
      openLightbox(index);
    });
  });

  coverflowDots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      coverflowIndex = index;
      updateCoverflow();
      openLightbox(index);
    });
  });

  coverflowPrev?.addEventListener("click", () => {
    coverflowIndex = (coverflowIndex - 1 + coverflowTotal) % coverflowTotal;
    updateCoverflow();
  });

  coverflowNext?.addEventListener("click", () => {
    coverflowIndex = (coverflowIndex + 1) % coverflowTotal;
    updateCoverflow();
  });

  lightboxPrev?.addEventListener("click", (e) => {
    e.stopPropagation();
    coverflowIndex = (coverflowIndex - 1 + coverflowTotal) % coverflowTotal;
    updateCoverflow();
    openLightbox(coverflowIndex);
  });

  lightboxNext?.addEventListener("click", (e) => {
    e.stopPropagation();
    coverflowIndex = (coverflowIndex + 1) % coverflowTotal;
    updateCoverflow();
    openLightbox(coverflowIndex);
  });

  closeLightboxBtn?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox?.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") lightboxPrev?.click();
    if (e.key === "ArrowRight") lightboxNext?.click();
  });

  /* =========================
     INIT
  ========================== */
  applyLanguage(window.currentLang);
  applyTheme(theme);
  if (coverflowCards.length) updateCoverflow();
});
