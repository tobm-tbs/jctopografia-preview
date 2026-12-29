document.addEventListener("DOMContentLoaded", function () {
  /* =========================
     ROLAGEM SUAVE EM ÂNCORAS (GARANTIDA)
  ========================== */
  const header = document.querySelector("header");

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
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const nextY = startY + distance * easeInOutCubic(progress);

      window.scrollTo(0, nextY);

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

  /* =========================
     ANO AUTOMÁTICO
  ========================== */
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* =========================
     MENU MOBILE
  ========================== */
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

  /* =========================
     CONTADOR ANIMADO
  ========================== */
  const counter = document.querySelector(".counter");
  if (counter) {
    const target = Number(counter.getAttribute("data-target")) || 1000;
    let animated = false;

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function animateCounter() {
      let startTime = null;
      const duration = 1800;

      function update(currentTime) {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);
        const value = Math.floor(easeOutCubic(progress) * target);
        counter.textContent = value.toLocaleString("pt-BR");

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          counter.textContent = target.toLocaleString("pt-BR");
        }
      }

      requestAnimationFrame(update);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !animated) {
            animateCounter();
            animated = true;
          }
        });
      },
      { threshold: 0.4 }
    );

    observer.observe(counter);
  }

  /* =========================
     MAPA DO BRASIL INTERATIVO
  ========================== */
  const mapaContainer = document.getElementById("mapa-container");
  const infoBox = document.getElementById("estado-info");
  const estadoCta = document.getElementById("estado-cta");

  if (mapaContainer && infoBox) {
    fetch("brazil.svg")
      .then((response) => {
        if (!response.ok) throw new Error("Falha ao carregar SVG");
        return response.text();
      })
      .then((svg) => {
        mapaContainer.innerHTML = svg;

        const svgElement = mapaContainer.querySelector("svg");
        if (svgElement) {
          svgElement.removeAttribute("width");
          svgElement.removeAttribute("height");
          if (!svgElement.getAttribute("viewBox")) {
            svgElement.setAttribute("viewBox", "-30 -30 675 700");
          }
          svgElement.style.overflow = "visible";
        }

        const estados = mapaContainer.querySelectorAll("path");
        let estadoFixado = null;

        function aplicarEstado(el) {
          estados.forEach((e) => {
            e.classList.remove("estado-ativo");
            e.classList.add("estado-inativo");
          });

          el.classList.remove("estado-inativo");
          el.classList.add("estado-ativo");

          const nome = el.getAttribute("title") || el.id || "Estado";
          const sigla = el.id ? el.id.replace("BR-", "") : "";
          const label = sigla ? `${nome} (${sigla})` : nome;

          infoBox.textContent = label;

          if (estadoCta) {
            const msg = encodeURIComponent(`Olá, equipe JC Topografia! Gostaria de solicitar um orçamento para atendimento em ${label}.`);
            estadoCta.href = `https://wa.me/5535998248013?text=${msg}`;
            estadoCta.textContent = `Solicitar atendimento em ${sigla || nome} →`;
            estadoCta.classList.remove("is-hidden");
          }
        }

        function resetEstados() {
          if (estadoFixado) {
            aplicarEstado(estadoFixado);
            return;
          }
          estados.forEach((e) => {
            e.classList.remove("estado-ativo", "estado-inativo");
          });
          infoBox.textContent = "Toque ou passe o mouse no mapa";
          if (estadoCta) {
            estadoCta.classList.add("is-hidden");
          }
        }

        estados.forEach((estado) => {
          const nome = estado.getAttribute("title") || estado.id || "Estado";
          const sigla = estado.id ? estado.id.replace("BR-", "") : "";
          estado.setAttribute("tabindex", "0");
          estado.setAttribute("role", "button");
          estado.setAttribute("aria-label", sigla ? `Selecionar ${nome} (${sigla})` : `Selecionar ${nome}`);

          estado.addEventListener("mouseenter", function () {
            aplicarEstado(this);
          });
          estado.addEventListener("focus", function () {
            aplicarEstado(this);
          });
          estado.addEventListener("click", function () {
            estadoFixado = this;
            aplicarEstado(this);
          });
          estado.addEventListener("keydown", function (ev) {
            if (ev.key === "Enter" || ev.key === " ") {
              ev.preventDefault();
              estadoFixado = this;
              aplicarEstado(this);
            }
          });
        });

        if (svgElement) {
          svgElement.addEventListener("mouseleave", resetEstados);
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar mapa:", error);
      });
  }

  /* =========================
     FORMULÁRIO -> WHATSAPP
  ========================== */
  const form = document.getElementById("whatsapp-form");
  const overlay = document.getElementById("redirect-overlay");

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const consent = document.getElementById("consentimento-lgpd");
      if (consent && !consent.checked) {
        consent.focus();
        return;
      }

      const nome = document.getElementById("nome").value.trim();
      const cidade = document.getElementById("cidade").value.trim();
      const tipoImovel = document.getElementById("tipo-imovel")?.value.trim() || "";
      const areaAprox = document.getElementById("area-aprox")?.value.trim() || "";
      const servico = document.getElementById("servico").value.trim();
      const documentacao = document.getElementById("documentacao")?.value.trim() || "";
      const mensagem = document.getElementById("mensagem").value.trim();

      const linhas = [
        "Olá, equipe JC Topografia e Meio Ambiente! Gostaria de um orçamento:",
        `*Nome:* ${nome}`,
        `*Cidade/UF:* ${cidade}`,
      ];

      if (tipoImovel) linhas.push(`*Tipo de imóvel:* ${tipoImovel}`);
      linhas.push(`*Serviço:* ${servico}`);
      if (areaAprox) linhas.push(`*Área aproximada:* ${areaAprox}`);
      if (documentacao) linhas.push(`*Documentação:* ${documentacao}`);
      if (mensagem) linhas.push(`*Detalhes:* ${mensagem}`);

      const url = `https://wa.me/5535998248013?text=${encodeURIComponent(linhas.join("\n"))}`;

      if (overlay) {
        overlay.classList.add("active");
        setTimeout(() => {
          overlay.classList.remove("active");
          window.open(url, "_blank", "noopener,noreferrer");
        }, 500);
      } else {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    });
  }

  /* =========================
     AVISO DE COOKIES (ESSENCIAIS)
  ========================== */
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
