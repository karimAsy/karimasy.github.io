// Theme initialization & persistence
(function () {
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.setAttribute("data-theme", saved || (prefersDark ? "dark" : "light"));

  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
    });
  }

  // Mobile nav toggle
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => navLinks.classList.remove("open"))
    );
  }

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  // Copy code blocks
  document.querySelectorAll(".copy-code-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.innerText);
        showToast("Commands copied to clipboard");
      } catch {
        showToast("Select and copy manually");
      }
    });
  });

  // Publication category filters
  const filterBtns = document.querySelectorAll(".filter-btn");
  const pubCards = document.querySelectorAll(".pub-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      pubCards.forEach((card) => {
        const cats = (card.dataset.category || "").split(" ");
        card.style.display = filter === "all" || cats.includes(filter) ? "" : "none";
      });
    });
  });

  // BibTeX modal
  const bibModal = document.getElementById("bibModal");
  const bibContent = document.getElementById("bibModalContent");
  const closeBib = document.getElementById("closeBibModal");
  const copyBib = document.getElementById("copyBibBtn");

  document.querySelectorAll(".bibtex-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tpl = document.getElementById(btn.dataset.bib);
      if (!tpl || !bibModal || !bibContent) return;
      bibContent.textContent = tpl.innerHTML.trim();
      bibModal.hidden = false;
    });
  });

  if (closeBib && bibModal) {
    closeBib.addEventListener("click", () => (bibModal.hidden = true));
    bibModal.addEventListener("click", (e) => {
      if (e.target === bibModal) bibModal.hidden = true;
    });
  }

  if (copyBib && bibContent) {
    copyBib.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(bibContent.textContent);
        showToast("BibTeX copied to clipboard");
      } catch {
        showToast("Could not copy automatically");
      }
    });
  }

  // Lightbox for technical figures
  const lightbox = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCap = document.getElementById("lightboxCaption");
  const closeLightbox = document.getElementById("closeLightbox");

  document.querySelectorAll(".zoomable-img").forEach((img) => {
    img.addEventListener("click", () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCap.textContent = img.alt || "";
      lightbox.hidden = false;
    });
  });

  if (closeLightbox && lightbox) {
    closeLightbox.addEventListener("click", () => (lightbox.hidden = true));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.hidden = true;
    });
  }

  // Escape key closes any open modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (bibModal) bibModal.hidden = true;
      if (lightbox) lightbox.hidden = true;
    }
  });

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
