/* ============================================================
   Prakash Kumar — Portfolio interactivity
   ============================================================ */
(() => {
  // ----- Year ---------------------------------------------------
  document.getElementById("year").textContent = new Date().getFullYear();

  // ----- Theme toggle ------------------------------------------
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const stored = localStorage.getItem("pk-theme");
  if (stored === "light") root.setAttribute("data-theme", "light");
  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    if (next === "light") root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
    localStorage.setItem("pk-theme", next);
  });

  // ----- Mobile nav --------------------------------------------
  const hamburger = document.getElementById("navHamburger");
  const navLinks = document.getElementById("navLinks");
  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("is-open");
    navLinks.classList.toggle("is-open");
  });
  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      hamburger.classList.remove("is-open");
      navLinks.classList.remove("is-open");
    })
  );

  // ----- Scrolled nav state ------------------------------------
  const nav = document.getElementById("nav");
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 16);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ----- Active section highlight ------------------------------
  const sections = document.querySelectorAll("main section[id]");
  const linkMap = new Map();
  document.querySelectorAll(".nav__link").forEach((link) => {
    const id = link.getAttribute("href").slice(1);
    linkMap.set(id, link);
  });
  const activeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const link = linkMap.get(entry.target.id);
          if (!link) return;
          linkMap.forEach((l) => l.classList.remove("is-active"));
          link.classList.add("is-active");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => activeObserver.observe(s));

  // ----- Reveal on scroll --------------------------------------
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // ----- Cursor glow -------------------------------------------
  const glow = document.querySelector(".cursor-glow");
  if (glow && window.matchMedia("(pointer: fine)").matches) {
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;
    document.addEventListener("mousemove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
    });
    const tick = () => {
      cx += (tx - cx) * 0.15;
      cy += (ty - cy) * 0.15;
      glow.style.transform = `translate(calc(${cx}px - 50%), calc(${cy}px - 50%))`;
      requestAnimationFrame(tick);
    };
    tick();
  } else if (glow) {
    glow.style.display = "none";
  }

  // ----- Skill-card spotlight -----------------------------------
  document.querySelectorAll(".skill-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // ----- Typewriter --------------------------------------------
  const tw = document.getElementById("typewriter");
  if (tw) {
    const phrases = [
      "Frontend Developer",
      "React.js Specialist",
      "UI/UX Enthusiast",
      "Problem Solver",
    ];
    let p = 0;
    let i = 0;
    let deleting = false;
    const typeSpeed = 75;
    const deleteSpeed = 40;
    const holdAfterTyped = 1400;
    const holdAfterDeleted = 250;
    const step = () => {
      const phrase = phrases[p];
      if (!deleting) {
        tw.textContent = phrase.slice(0, i + 1);
        i++;
        if (i === phrase.length) {
          deleting = true;
          setTimeout(step, holdAfterTyped);
          return;
        }
        setTimeout(step, typeSpeed);
      } else {
        tw.textContent = phrase.slice(0, i - 1);
        i--;
        if (i === 0) {
          deleting = false;
          p = (p + 1) % phrases.length;
          setTimeout(step, holdAfterDeleted);
          return;
        }
        setTimeout(step, deleteSpeed);
      }
    };
    step();
  }

  // ----- Stats counter -----------------------------------------
  const formatNum = (val, decimals, suffix) => {
    const fixed = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
    return `${fixed}${suffix}`;
  };

  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = formatNum(target * eased, decimals, suffix);
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = formatNum(target, decimals, suffix);
    };
    requestAnimationFrame(tick);
  };

  const statObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  document.querySelectorAll(".stat__num").forEach((el) => statObserver.observe(el));

  // ----- Project filter ----------------------------------------
  const filterBtns = document.querySelectorAll(".filter");
  const projects = document.querySelectorAll(".project");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove("filter--active"));
      btn.classList.add("filter--active");
      projects.forEach((p) => {
        const tags = (p.dataset.tags || "").split(/\s+/);
        const show = filter === "all" || tags.includes(filter);
        p.classList.toggle("is-hidden", !show);
      });
    });
  });

  // ----- Back to top -------------------------------------------
  const toTop = document.getElementById("toTop");
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
})();
