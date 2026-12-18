import { getLang } from "../../books/design-patterns/explanations/i18n.js";
import { getActiveBookFromHash } from "../components/sidebar.js";

const CHAPTER_RE = /^#\/(padrao|clean-code\/capitulo|grokking-algorithms\/capitulo|java\/capitulo|node\/capitulo)\/[^/]+$/;
const LAST_KEY = "devbooks_last_visited";

const L = {
  pt: {
    continueTitle: "Continue de onde parou",
    continueCta: "Retomar leitura",
    readingTime: "de leitura",
    backToTop: "Voltar ao topo",
    markStudied: "Marcar como estudado",
    kbdHint: "Atalhos: ← → navegam entre capítulos, / busca",
    bookNames: {
      "design-patterns": "Padrões de Projeto",
      "clean-code": "Código Limpo",
      "grokking-algorithms": "Entendendo Algoritmos",
      java: "Java",
      node: "Node.js"
    }
  },
  en: {
    continueTitle: "Continue where you left off",
    continueCta: "Resume reading",
    readingTime: "read",
    backToTop: "Back to top",
    markStudied: "Mark as studied",
    kbdHint: "Shortcuts: ← → navigate chapters, / search",
    bookNames: {
      "design-patterns": "Design Patterns",
      "clean-code": "Clean Code",
      "grokking-algorithms": "Grokking Algorithms",
      java: "Java",
      node: "Node.js"
    }
  },
  es: {
    continueTitle: "Continúa donde lo dejaste",
    continueCta: "Reanudar lectura",
    readingTime: "de lectura",
    backToTop: "Volver arriba",
    markStudied: "Marcar como estudiado",
    kbdHint: "Atajos: ← → navegan capítulos, / buscar",
    bookNames: {
      "design-patterns": "Patrones de Diseño",
      "clean-code": "Código Limpio",
      "grokking-algorithms": "Entendiendo Algoritmos",
      java: "Java",
      node: "Node.js"
    }
  },
  it: {
    continueTitle: "Riprendi da dove avevi lasciato",
    continueCta: "Riprendi lettura",
    readingTime: "di lettura",
    backToTop: "Torna su",
    markStudied: "Segna come studiato",
    kbdHint: "Scorciatoie: ← → sfogliano i capitoli, / cerca",
    bookNames: {
      "design-patterns": "Design Pattern",
      "clean-code": "Clean Code",
      "grokking-algorithms": "Grokking Algorithms",
      java: "Java",
      node: "Node.js"
    }
  },
  fr: {
    continueTitle: "Reprendre là où vous en étiez",
    continueCta: "Reprendre la lecture",
    readingTime: "de lecture",
    backToTop: "Haut de page",
    markStudied: "Marquer comme étudié",
    kbdHint: "Raccourcis : ← → changent de chapitre, / rechercher",
    bookNames: {
      "design-patterns": "Design Patterns",
      "clean-code": "Clean Code",
      "grokking-algorithms": "Grokking Algorithms",
      java: "Java",
      node: "Node.js"
    }
  }
};

const tr = (key) => (L[getLang()] || L.pt)[key] || L.pt[key];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getPagers(root) {
  if (!root) return {};
  const header = root.classList?.contains("page-action-header")
    ? root
    : root.querySelector(".page-action-header");
  const groups = header ? header.querySelectorAll(".pager-buttons") : [];
  if (groups.length < 2) return {};
  return {
    prev: groups[0].querySelector(".pager-btn"),
    next: groups[groups.length - 1].querySelector(".pager-btn")
  };
}

let progressEl = null;
let backToTopBtn = null;
let rafPending = false;
let initialized = false;

function updateProgress() {
  if (!progressEl) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? Math.max(0, Math.min(100, (window.scrollY / max) * 100)) : 0;
  progressEl.style.width = `${pct.toFixed(2)}%`;

  if (backToTopBtn) {
    backToTopBtn.classList.toggle("is-visible", window.scrollY > 700);
  }
}

function scheduleProgressUpdate() {
  if (rafPending) return;
  rafPending = true;
  window.requestAnimationFrame(() => {
    rafPending = false;
    updateProgress();
  });
}

export function initLearningAids() {
  if (initialized) return;
  initialized = true;

  const header = document.querySelector(".top-header");
  if (header && !header.querySelector("#reading-progress")) {
    progressEl = document.createElement("div");
    progressEl.className = "reading-progress-bar";
    progressEl.id = "reading-progress";
    progressEl.setAttribute("aria-hidden", "true");
    header.appendChild(progressEl);
  }

  if (!document.getElementById("back-to-top-btn")) {
    backToTopBtn = document.createElement("button");
    backToTopBtn.type = "button";
    backToTopBtn.id = "back-to-top-btn";
    backToTopBtn.className = "back-to-top";
    const label = tr("backToTop");
    backToTopBtn.setAttribute("aria-label", label);
    backToTopBtn.title = label;
    backToTopBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>`;
    backToTopBtn.addEventListener("click", () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
    document.body.appendChild(backToTopBtn);
  }

  window.addEventListener("scroll", scheduleProgressUpdate, { passive: true });
  window.addEventListener("resize", scheduleProgressUpdate, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target;
    if (target && target.nodeType === Node.ELEMENT_NODE) {
      if (
        target.isContentEditable ||
        target.closest("input, textarea, select, [contenteditable], [role='tablist'], #pattern-visualizer-mount, #inline-lab-container, #inline-quiz-container, .sidebar")
      ) {
        return;
      }
    }

    if (e.key === "/") {
      const searchInput = document.getElementById("sidebar-filter-input");
      if (searchInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select?.();
      }
      return;
    }

    if (e.shiftKey) return;

    const mainArea = document.getElementById("main-content-area");
    if (!mainArea) return;

    if (e.key === "ArrowRight") {
      const { next } = getPagers(mainArea);
      const href = next?.getAttribute("href");
      if (href) {
        window.location.hash = href;
      }
    } else if (e.key === "ArrowLeft") {
      const { prev } = getPagers(mainArea);
      const href = prev?.getAttribute("href");
      if (href) {
        window.location.hash = href;
      }
    }
  });
}

function saveLastVisited(contentArea, hash) {
  const bookId = getActiveBookFromHash(hash);
  if (!bookId || bookId === "estante") return;

  const titleEl = contentArea.querySelector(".page-title, .pattern-title");
  let title = "";
  if (titleEl) {
    const firstText = Array.from(titleEl.childNodes).find(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()
    );
    title = (firstText ? firstText.textContent : titleEl.textContent).trim();
  }
  if (!title) title = document.title;

  try {
    const current = JSON.parse(localStorage.getItem(LAST_KEY) || "{}");
    current[bookId] = { hash, title, ts: Date.now() };
    localStorage.setItem(LAST_KEY, JSON.stringify(current));
  } catch {
    // ignore storage errors
  }
}

function addReadingTimeBadge(contentArea) {
  const badges = contentArea.querySelector(".pattern-meta-badges, .pattern-header-badges");
  if (!badges || badges.querySelector(".badge-reading-time")) return;

  const hasExisting = Array.from(badges.querySelectorAll(".badge")).some((b) =>
    /leitura|reading|lectura|lettura|lecture/i.test(b.textContent || "")
  );
  if (hasExisting) return;

  const clone = contentArea.cloneNode(true);
  clone.querySelectorAll("pre, code, svg, script").forEach((el) => el.remove());
  const words = (clone.textContent || "").trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));

  const badge = document.createElement("span");
  badge.className = "badge badge-scope badge-reading-time";
  badge.textContent = `~${minutes} min ${tr("readingTime")}`;
  badges.appendChild(badge);
}

function enhanceChapterNavigation(contentArea) {
  const topBtn = contentArea.querySelector("#btn-toggle-bookmark");
  let headers = Array.from(contentArea.querySelectorAll(".page-action-header"));

  if (topBtn && headers.length === 1 && !contentArea.querySelector("[data-aids-bottom]")) {
    const bottom = headers[0].cloneNode(true);
    bottom.classList.add("mt-5");
    bottom.dataset.aidsBottom = "true";
    const clonedBtn = bottom.querySelector("#btn-toggle-bookmark");
    if (clonedBtn) clonedBtn.remove();
    contentArea.appendChild(bottom);
    headers = Array.from(contentArea.querySelectorAll(".page-action-header"));
  }

  for (const hdr of headers) {
    const { prev, next } = getPagers(hdr);
    if (prev && !prev.title) prev.title = "(←)";
    if (next && !next.title) next.title = "(→)";
  }

  const lastHeader = headers[headers.length - 1];
  if (topBtn && headers.length >= 2 && lastHeader && !lastHeader.querySelector("#btn-toggle-bookmark-bottom")) {
    const bottomBtn = document.createElement("button");
    bottomBtn.type = "button";
    bottomBtn.className = "bookmark-action-btn";
    bottomBtn.id = "btn-toggle-bookmark-bottom";
    bottomBtn.setAttribute("aria-label", tr("markStudied"));

    const sync = () => {
      bottomBtn.innerHTML = topBtn.innerHTML;
      bottomBtn.classList.toggle("marked", topBtn.classList.contains("marked"));
    };

    const groups = lastHeader.querySelectorAll(".pager-buttons");
    if (groups.length >= 2) {
      lastHeader.insertBefore(bottomBtn, groups[1]);
    } else {
      lastHeader.appendChild(bottomBtn);
    }

    sync();
    bottomBtn.addEventListener("click", () => {
      topBtn.click();
      sync();
    });

    const observer = new MutationObserver(sync);
    observer.observe(topBtn, {
      attributes: true,
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  if (lastHeader && !contentArea.querySelector(".kbd-hint")) {
    const hintEl = document.createElement("p");
    hintEl.className = "kbd-hint";
    hintEl.innerHTML = escapeHtml(tr("kbdHint")).replace(/([←→/])/g, "<kbd>$1</kbd>");
    lastHeader.after(hintEl);
  }
}

function renderContinueCard(contentArea) {
  if (contentArea.querySelector(".continue-card")) return;

  let best = null;
  try {
    const data = JSON.parse(localStorage.getItem(LAST_KEY) || "{}");
    for (const [bookId, entry] of Object.entries(data)) {
      if (
        entry &&
        typeof entry.hash === "string" &&
        entry.hash.startsWith("#/") &&
        entry.title &&
        (!best || entry.ts > best.ts)
      ) {
        best = { bookId, ...entry };
      }
    }
  } catch {
    return;
  }

  if (!best) return;

  const names = tr("bookNames");
  const bookName = names[best.bookId] || best.bookId;

  const card = document.createElement("a");
  card.className = "continue-card";
  card.href = best.hash;
  card.innerHTML = `
    <div class="continue-card-meta">
      <span class="continue-card-label">${escapeHtml(tr("continueTitle"))} · ${escapeHtml(bookName)}</span>
      <strong class="continue-card-title">${escapeHtml(best.title)}</strong>
    </div>
    <span class="continue-card-cta">${escapeHtml(tr("continueCta"))} →</span>
  `;

  const hero = contentArea.querySelector(".pe-home-hero");
  if (hero) {
    hero.after(card);
  } else {
    contentArea.prepend(card);
  }
}

export function applyPageAids(contentArea, hash = window.location.hash || "#/") {
  updateProgress();
  if (backToTopBtn) {
    const label = tr("backToTop");
    backToTopBtn.setAttribute("aria-label", label);
    backToTopBtn.title = label;
  }

  if (!contentArea) return;

  if (CHAPTER_RE.test(hash)) {
    saveLastVisited(contentArea, hash);
    addReadingTimeBadge(contentArea);
    enhanceChapterNavigation(contentArea);
    return;
  }

  if (hash === "#/" || hash === "#/estante" || hash === "") {
    renderContinueCard(contentArea);
  }
}
