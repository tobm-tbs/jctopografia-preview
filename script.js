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
     SELETOR INTELIGENTE DE CIDADES (PÁGINAS REGIONAIS)
  ========================== */
  const regSelect = document.getElementById("regiao-cidade-select");
  const regOutraWrap = document.getElementById("regiao-cidade-outra-wrap");
  const regOutraInput = document.getElementById("regiao-cidade-outra");
  const regGrid = document.getElementById("regiao-selector-grid");
  const regLabel = document.getElementById("regiao-cidade-ativa");
  const regBtnForm = document.getElementById("regiao-btn-diagnostico");
  const regBtnWa = document.getElementById("regiao-btn-whatsapp");

  const formCidadeEl = document.getElementById("cidade");
  const formCidadeOutraWrap = document.getElementById("cidade-outra-wrap");
  const formCidadeOutraEl = document.getElementById("cidade-outra");

  function syncFormCidadeVisibility(shouldFocus) {
    if (!formCidadeEl || !formCidadeOutraWrap || !formCidadeOutraEl) return;
    const isOutra = formCidadeEl.value === "__outra__";
    formCidadeOutraWrap.classList.toggle("is-hidden", !isOutra);
    formCidadeOutraEl.required = isOutra;
    if (isOutra && shouldFocus) {
      formCidadeOutraEl.focus();
    }
  }

  if (formCidadeEl && formCidadeOutraEl) {
    syncFormCidadeVisibility(false);
    formCidadeEl.addEventListener("change", () => syncFormCidadeVisibility(true));
  }

  if (regSelect) {
    const defaultRegionLabel = regSelect.getAttribute("data-region-name") || "sua região";

    function getRegCidadeAtual() {
      if (regSelect.value === "__outra__") {
        const digitada = regOutraInput ? regOutraInput.value.trim() : "";
        return digitada || "";
      }
      return regSelect.value;
    }

    function updateRegUI(fromSelectChange) {
      const isOutra = regSelect.value === "__outra__";
      if (regOutraWrap) regOutraWrap.classList.toggle("is-hidden", !isOutra);
      if (regGrid) regGrid.classList.toggle("is-single", !isOutra);
      if (isOutra && fromSelectChange && regOutraInput) {
        regOutraInput.focus();
      }

      const cidadeAtual = getRegCidadeAtual();
      const exibicao = cidadeAtual || defaultRegionLabel;

      if (regLabel) {
        regLabel.textContent = cidadeAtual || "Digite sua cidade acima";
      }

      if (regBtnWa) {
        const msg = encodeURIComponent(
          `Olá, equipe JC Topografia! Preciso de um orçamento para um imóvel em ${exibicao}.`
        );
        regBtnWa.href = `https://wa.me/5535998248013?text=${msg}`;
      }

      // Sincroniza com o formulário de diagnóstico abaixo
      if (formCidadeEl && formCidadeEl.tagName === "SELECT") {
        if (isOutra) {
          formCidadeEl.value = "__outra__";
          syncFormCidadeVisibility(false);
          if (formCidadeOutraEl) formCidadeOutraEl.value = cidadeAtual;
        } else {
          const exists = Array.from(formCidadeEl.options).some((opt) => opt.value === regSelect.value);
          if (exists) {
            formCidadeEl.value = regSelect.value;
            syncFormCidadeVisibility(false);
          }
        }
      }
    }

    updateRegUI(false);
    regSelect.addEventListener("change", () => updateRegUI(true));
    if (regOutraInput) {
      regOutraInput.addEventListener("input", () => updateRegUI(false));
    }

    if (regBtnForm) {
      regBtnForm.addEventListener("click", () => {
        updateRegUI(false);
      });
    }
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
      let cidade = document.getElementById("cidade").value.trim();
      if (cidade === "__outra__") {
        cidade = formCidadeOutraEl ? formCidadeOutraEl.value.trim() : "";
        if (!cidade) {
          if (formCidadeOutraEl) formCidadeOutraEl.focus();
          return;
        }
      }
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

      if (typeof window.jcTrackEvent === "function") {
        window.jcTrackEvent("generate_lead", {
          service_type: servico || "nao_informado",
          property_type: tipoImovel || "nao_informado",
        });
      }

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
     COOKIES LGPD + GOOGLE ANALYTICS 4 (G-5BFW1T9VEN)
  ========================== */
  const GA4_ID = "G-5BFW1T9VEN";
  const COOKIE_KEY = "jc_cookie_pref";
  let ga4Loaded = false;

  function carregarGA4() {
    if (ga4Loaded) return;
    ga4Loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA4_ID, {
      anonymize_ip: true,
      allow_google_signals: false,
    });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
    document.head.appendChild(s);
  }

  window.jcTrackEvent = function (name, params) {
    if (ga4Loaded && typeof window.gtag === "function") {
      window.gtag("event", name, params || {});
    }
  };

  document.querySelectorAll('a[href^="https://wa.me/"]').forEach((link) => {
    link.addEventListener("click", () => {
      window.jcTrackEvent("whatsapp_click", {
        cta_label: (link.textContent || link.getAttribute("aria-label") || "whatsapp").trim().slice(0, 60),
      });
    });
  });

  document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
    link.addEventListener("click", () => {
      window.jcTrackEvent("phone_click", { cta_label: "telefone_contato" });
    });
  });

  const cookieBanner = document.getElementById("jc-privacy-bar");
  const acceptAllBtn = document.getElementById("jc-consent-all");
  const acceptEssBtn = document.getElementById("jc-consent-ess");
  const openCookiePrefs = document.getElementById("open-cookie-prefs");

  if (cookieBanner) {
    let pref = null;
    try {
      pref = localStorage.getItem(COOKIE_KEY);
    } catch (_) {}

    if (pref === "all") {
      carregarGA4();
    } else if (pref !== "essentials") {
      cookieBanner.classList.remove("is-hidden");
    }

    if (acceptAllBtn) {
      acceptAllBtn.addEventListener("click", () => {
        try {
          localStorage.setItem(COOKIE_KEY, "all");
        } catch (_) {}
        cookieBanner.classList.add("is-hidden");
        carregarGA4();
      });
    }

    if (acceptEssBtn) {
      acceptEssBtn.addEventListener("click", () => {
        try {
          localStorage.setItem(COOKIE_KEY, "essentials");
        } catch (_) {}
        cookieBanner.classList.add("is-hidden");
      });
    }

    if (openCookiePrefs) {
      openCookiePrefs.addEventListener("click", () => {
        cookieBanner.classList.remove("is-hidden");
        if (acceptAllBtn) acceptAllBtn.focus();
      });
    }
  }
});
