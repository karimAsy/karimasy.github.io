(function () {
  const toastEl = document.getElementById("toast");
  let timer = null;
  function notify(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  // Scroll-responsive avatar scaling (81px at top -> 65px while scrolled)
  const railRight = document.getElementById("railRight");
  if (railRight) {
    let scrolledState = false;
    function updateScrollState() {
      const y = window.scrollY || document.documentElement.scrollTop;
      if (!scrolledState && y > 50) {
        scrolledState = true;
        railRight.classList.add("is-scrolled");
      } else if (scrolledState && y < 15) {
        scrolledState = false;
        railRight.classList.remove("is-scrolled");
      }
    }
    window.addEventListener("scroll", updateScrollState, { passive: true });
    updateScrollState();
  }

  // Mobile menu
  const menuBtn = document.getElementById("menuToggle");
  const topNav = document.getElementById("topNav");
  if (menuBtn && topNav) {
    menuBtn.addEventListener("click", () => {
      const open = topNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    topNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        topNav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      })
    );
  }

  // Collapsible TOC (auto-collapse on mobile)
  const tocToggle = document.getElementById("tocToggle");
  const tocBox = document.getElementById("tocBox");
  if (tocToggle && tocBox) {
    if (window.innerWidth <= 820) {
      tocBox.classList.add("collapsed");
      tocToggle.setAttribute("aria-expanded", "false");
    }
    tocToggle.addEventListener("click", () => {
      const collapsed = tocBox.classList.toggle("collapsed");
      tocToggle.setAttribute("aria-expanded", String(!collapsed));
    });
  }

  // Scrollspy for Left TOC active blue indicator
  const tocLinks = Array.from(document.querySelectorAll(".toc-link"));
  const sections = tocLinks
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            tocLinks.forEach((l) =>
              l.classList.toggle("active", l.getAttribute("href") === id)
            );
          }
        });
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
  }

  // Copy as Markdown
  const copyMdBtn = document.getElementById("copyMdBtn");
  const mdTpl = document.getElementById("profile-markdown");
  if (copyMdBtn && mdTpl) {
    copyMdBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(mdTpl.innerHTML.trim());
        notify("Copied portfolio summary as Markdown");
      } catch {
        notify("Copy failed — please try manually");
      }
    });
  }

  // Share link button
  const shareBtn = document.getElementById("shareBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        notify("Link copied to clipboard");
      } catch {
        notify("Copy URL from address bar");
      }
    });
  }

  // Copy CLI snippet
  document.querySelectorAll(".code-copy").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const el = document.getElementById(btn.dataset.target);
      if (!el) return;
      try {
        await navigator.clipboard.writeText(el.innerText);
        notify("Commands copied");
      } catch {
        notify("Copy manually");
      }
    });
  });

  // BibTeX modal
  const bibModal = document.getElementById("bibModal");
  const bibText = document.getElementById("bibText");
  const closeBib = document.getElementById("closeBib");
  const copyBib = document.getElementById("copyBib");

  document.querySelectorAll(".bibtex-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tpl = document.getElementById(btn.dataset.bib);
      if (!tpl || !bibModal || !bibText) return;
      bibText.textContent = tpl.innerHTML.trim();
      bibModal.hidden = false;
    });
  });

  if (closeBib && bibModal) {
    closeBib.addEventListener("click", () => (bibModal.hidden = true));
    bibModal.addEventListener("click", (e) => {
      if (e.target === bibModal) bibModal.hidden = true;
    });
  }

  if (copyBib && bibText) {
    copyBib.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(bibText.textContent);
        notify("BibTeX copied");
      } catch {
        notify("Copy manually");
      }
    });
  }

  // Image lightbox
  const imgModal = document.getElementById("imgModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const closeImg = document.getElementById("closeImg");

  document.querySelectorAll(".zoomable").forEach((img) => {
    img.addEventListener("click", () => {
      if (!imgModal || !lightboxImg) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      imgModal.hidden = false;
    });
  });

  if (closeImg && imgModal) {
    closeImg.addEventListener("click", () => (imgModal.hidden = true));
    imgModal.addEventListener("click", (e) => {
      if (e.target === imgModal) imgModal.hidden = true;
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (bibModal) bibModal.hidden = true;
      if (imgModal) imgModal.hidden = true;
    }
  });

  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
