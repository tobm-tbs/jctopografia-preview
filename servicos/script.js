document.addEventListener("DOMContentLoaded", function () {
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  const header = document.querySelector("header");
  const toggle = document.getElementById("menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (toggle && navLinks) {
    function closeMenu() {
      navLinks.classList.remove("active");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = navLinks.classList.toggle("active");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (e) => {
      if (navLinks.classList.contains("active") && !navLinks.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinks.classList.contains("active")) {
        closeMenu();
      }
    });
  }

  function smoothScrollTo(targetY, duration = 650) {
    const startY = window.scrollY || window.pageYOffset;
    const distance = targetY - startY;
    let startTime = null;
    document.documentElement.style.scrollBehavior = "auto";

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function step(currentTime) {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      window.scrollTo(0, startY + distance * easeInOutCubic(progress));
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        document.documentElement.style.scrollBehavior = "";
      }
    }

    requestAnimationFrame(step);
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      const headerHeight = header ? header.offsetHeight : 0;
      const top = Math.max(
        0,
        targetEl.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - headerHeight - 8
      );
      smoothScrollTo(top, 650);
    });
  });

  const cookieBanner = document.getElementById("cookie-banner");
  const cookieAccept = document.getElementById("cookie-accept");
  const openCookiePrefs = document.getElementById("open-cookie-prefs");
  const COOKIE_KEY = "jc_cookie_pref";

  if (cookieBanner) {
    try {
      if (!localStorage.getItem(COOKIE_KEY)) {
        cookieBanner.classList.remove("is-hidden");
      }
    } catch (_) {
      cookieBanner.classList.remove("is-hidden");
    }

    if (cookieAccept) {
      cookieAccept.addEventListener("click", () => {
        try {
          localStorage.setItem(COOKIE_KEY, "essentials_accepted");
        } catch (_) {}
        cookieBanner.classList.add("is-hidden");
      });
    }

    if (openCookiePrefs) {
      openCookiePrefs.addEventListener("click", () => {
        cookieBanner.classList.remove("is-hidden");
        if (cookieAccept) cookieAccept.focus();
      });
    }
  }
});
