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
    toggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("active");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        toggle.setAttribute("aria-expanded", "false");
      });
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

        function resetEstados() {
          estados.forEach((e) => {
            e.classList.remove("estado-ativo", "estado-inativo");
          });
          infoBox.textContent = "Passe o mouse ou toque no mapa";
        }

        estados.forEach((estado) => {
          function ativar() {
            estados.forEach((e) => {
              e.classList.remove("estado-ativo");
              e.classList.add("estado-inativo");
            });

            this.classList.remove("estado-inativo");
            this.classList.add("estado-ativo");

            const nome = this.getAttribute("title") || this.id || "Estado";
            const sigla = this.id ? this.id.replace("BR-", "") : "";

            infoBox.textContent = sigla ? `${nome} (${sigla})` : nome;
          }

          estado.addEventListener("mouseenter", ativar);
          estado.addEventListener("click", ativar);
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

      const nome = document.getElementById("nome").value.trim();
      const servico = document.getElementById("servico").value.trim();
      const cidade = document.getElementById("cidade").value.trim();
      const mensagem = document.getElementById("mensagem").value.trim();

      let texto = `Olá, equipe JC Topografia e Meio Ambiente!%0A`;
      texto += `*Nome:* ${encodeURIComponent(nome)}%0A`;
      texto += `*Serviço:* ${encodeURIComponent(servico)}%0A`;
      texto += `*Cidade/UF:* ${encodeURIComponent(cidade)}`;
      if (mensagem) {
        texto += `%0A*Detalhes:* ${encodeURIComponent(mensagem)}`;
      }

      const url = `https://wa.me/5535998248013?text=${texto}`;

      if (overlay) {
        overlay.classList.add("active");
        setTimeout(() => {
          overlay.classList.remove("active");
          window.open(url, "_blank", "noopener");
        }, 700);
      } else {
        window.open(url, "_blank", "noopener");
      }
    });
  }
});
