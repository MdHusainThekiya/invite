// ===== Edit your invitation details here =====
const CONFIG = {
  groom: "Husain",
  bride: "Alisha",
  groomParents: "S/o Mr & Mrs Khairunnisa Abdul Habib Thekiya",
  brideParents: "D/o Mr & Mrs Shabana Shakil Memon",
  groomCity: "Mumbra Dist. Thane",
  brideCity: "Chiplun Dist. Ratnagiri",
  // Shown on page 1 under "With the blessings of"
  elders: [
    { name: "Late Haji Mohammad Hussain Mohammad Ibrahim Thekiya", relation: "Grandfather" },
    { name: "Late Hajiyani Hawabai Mohammad Hussain Thekiya", relation: "Grandmother" },
  ],
  // Contact card on the last page (Indian mobile numbers, without +91)
  contacts: [
    { name: "Md Bilal", phone: "9423143056" },
  ],
  nikah: {
    dateText: "Saturday, 02 Jan 2027",
    timeText: "7:00 pm onwards",
    venue: "Beg Mohammad Hall, Mumbai",
    mapUrl: "https://maps.app.goo.gl/q1nJCDdmsGoCVp7Y9",
    start: "2027-01-02T19:00:00+05:30", // countdown target, Mumbai time (IST is +05:30)
  },
  walima: {
    dateText: "Sunday, 03 Jan 2027",
    timeText: "1:00 pm onwards",
    venue: "Kutchi Memon Hall, Mumbai",
    mapUrl: "https://maps.app.goo.gl/KcdU8iexD1jk7q219",
    start: "2027-01-03T13:00:00+05:30",
  },
};

// ===== Which invite: set by <html data-mode="..."> on each page =====
// index.html is the full invite (Nikah + Walima); walima/index.html is the Walima-only invite
const mode = document.documentElement.dataset.mode === "walima" ? "walima" : "nikah";
const isWalimaOnly = mode === "walima";

// Fill text fields ("nikah.venue" style keys read nested values)
const getField = (path) => path.split(".").reduce((obj, key) => obj?.[key], CONFIG);
document.querySelectorAll("[data-field]").forEach((el) => {
  const value = getField(el.dataset.field);
  if (value) el.textContent = value;
  else el.remove();
});
document.querySelectorAll("[data-field-href]").forEach((el) => {
  el.href = getField(el.dataset.fieldHref);
});
document.title = `${CONFIG.groom.split(" ")[0]} & ${CONFIG.bride.split(" ")[0]} · ${isWalimaOnly ? "Walima" : "Nikah"}`;

// Great Vibes' capital A looks like a lowercase "a": draw it in Alex Brush instead
document.querySelectorAll(".names .name").forEach((el) => {
  const parts = el.textContent.split(/(?<![\p{L}])A/u); // "A" at the start of a word
  if (parts.length < 2) return;
  el.textContent = "";
  parts.forEach((part, i) => {
    if (i > 0) {
      const a = document.createElement("span");
      a.className = "cap-a";
      a.textContent = "A";
      el.append(a);
    }
    el.append(part);
  });
});

// ===== Keep long name lines on one line =====
// Shrink a group of lines to the same size so the longest one fits its box
function fitTogether(lines, box) {
  lines = [...lines];
  lines.forEach((el) => (el.style.fontSize = ""));
  if (!box || !lines.length) return;
  const pad = getComputedStyle(box);
  const maxWidth = box.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
  const scale = Math.min(1, ...lines.map((el) => maxWidth / el.scrollWidth));
  if (scale < 1) {
    const size = parseFloat(getComputedStyle(lines[0]).fontSize) * scale * 0.98;
    lines.forEach((el) => (el.style.fontSize = `${Math.max(size, 11)}px`));
  }
}
function fitNameLines() {
  fitTogether(document.querySelectorAll(".names .parent"), document.querySelector(".arch")); // parents
  fitTogether(document.querySelectorAll(".blessings .elder"), document.querySelector(".blessings")?.closest(".content")); // grandparents
}

// ===== Fit each page to one screen =====
// If a page's content is taller than the space it has, shrink it with CSS zoom
// (which keeps the layout centred). Below MIN_ZOOM the text would get too small,
// so that page is allowed to grow and scroll instead.
const MIN_ZOOM = 0.72;
function fitPages() {
  document.querySelectorAll(".page").forEach((page) => {
    const box = page.querySelector(".arch") || page;
    const target = page.querySelector(".arch-inner") || page.querySelector(".content");
    if (!target) return;
    target.style.zoom = "";
    page.classList.remove("too-tall");
    const cs = getComputedStyle(box);
    const room = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const need = target.getBoundingClientRect().height;
    if (need <= room) return;
    const zoom = room / need;
    if (zoom >= MIN_ZOOM) target.style.zoom = zoom.toFixed(3);
    else {
      target.style.zoom = MIN_ZOOM;
      page.classList.add("too-tall");
    }
  });
}

function fitAll() {
  document.querySelectorAll(".page .content, .page .arch-inner").forEach((el) => (el.style.zoom = ""));
  fitNameLines(); // one-line names first, at full size
  fitPages();
}
document.fonts.ready.then(fitAll);
document.fonts.addEventListener("loadingdone", fitAll); // re-measure once late fonts arrive
window.addEventListener("resize", fitAll);

// ===== Contact card =====
// Each contact gets a Call and a WhatsApp button; taps are counted in GoatCounter
const PHONE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>';
const WHATSAPP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.25-.12-1.47-.72-1.7-.8-.23-.09-.4-.13-.56.12-.17.25-.64.8-.79.97-.14.16-.29.18-.54.06a6.7 6.7 0 0 1-3.34-2.92c-.25-.43.25-.4.72-1.34.08-.16.04-.3-.02-.43l-.76-1.83c-.2-.48-.4-.41-.56-.42h-.48a.92.92 0 0 0-.66.31 2.8 2.8 0 0 0-.87 2.07 4.8 4.8 0 0 0 1 2.56 11 11 0 0 0 4.24 3.74c1.58.68 2.2.74 2.99.62.48-.07 1.47-.6 1.68-1.18.2-.58.2-1.08.14-1.18-.06-.1-.23-.17-.48-.29Z"/></svg>';

const contactsBox = document.getElementById("contacts");
CONFIG.contacts.forEach(({ name, phone }) => {
  const digits = phone.replace(/\D/g, "").slice(-10);
  const slug = name.toLowerCase().replace(/[^a-z]+/g, "-");
  const row = document.createElement("div");
  row.className = "contact-row";

  const who = document.createElement("p");
  who.className = "contact-name";
  who.textContent = name;

  const actions = document.createElement("div");
  actions.className = "contact-actions";
  [
    ["Call", `tel:+91${digits}`, PHONE_ICON, `call-${slug}`],
    ["WhatsApp", `https://wa.me/91${digits}`, WHATSAPP_ICON, `whatsapp-${slug}`],
  ].forEach(([label, href, icon, event]) => {
    const a = document.createElement("a");
    a.className = "btn btn-icon";
    a.href = href;
    if (href.startsWith("https:")) {
      a.target = "_blank";
      a.rel = "noopener";
    }
    a.innerHTML = `${icon}<span>${label}</span>`;
    a.setAttribute("aria-label", `${label} ${name}`);
    a.addEventListener("click", () =>
      window.goatcounter?.count?.({ path: event, title: `${label} ${name}`, event: true })
    );
    actions.append(a);
  });

  row.append(who, actions);
  contactsBox.append(row);
});

// ===== Envelope =====
// Always start from the first page; don't restore the old scroll position on refresh
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo(0, 0);

const envelope = document.getElementById("envelope");
const music = document.getElementById("music");
const musicBtn = document.getElementById("musicBtn");
const AUTO_OPEN_MS = 5000; // open by itself if the guest doesn't tap
let opened = false;

function openEnvelope(byItself = false) {
  if (opened) return;
  opened = true;
  clearTimeout(autoOpenTimer);
  window.scrollTo(0, 0);

  // Start music inside the tap gesture so mobile browsers allow it.
  // On auto-open there is no gesture, so browsers usually block it:
  // then start it on the guest's first touch instead.
  music.play().catch(() => {
    if (music.error) return; // no music file
    musicBtn.hidden = false;
    musicBtn.classList.add("paused");
    const startOnTouch = (e) => {
      if (!musicBtn.contains(e.target)) music.play().catch(() => {});
    };
    document.addEventListener("pointerdown", startOnTouch, { once: true });
  });

  envelope.classList.add("opening");
  setTimeout(() => envelope.classList.add("open"), 900);
  setTimeout(() => {
    document.body.classList.remove("locked");
    revealVisible();
    scrollArrow.hidden = false;
    updateArrow();
    // Guest who tapped knows how to scroll; one who waited gets a guided tour
    if (byItself) startAutoScroll();
  }, 1500);
  setTimeout(() => envelope.classList.add("gone"), 2400);
}

const autoOpenTimer = setTimeout(() => openEnvelope(true), AUTO_OPEN_MS);
envelope.addEventListener("click", () => openEnvelope());
envelope.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openEnvelope();
  }
});

// ===== Scroll-down arrow =====
const scrollArrow = document.getElementById("scrollArrow");
const pages = [...document.querySelectorAll(".page")];

scrollArrow.addEventListener("click", () => {
  // Next page whose top is below the current viewport top
  const next = pages.find((p) => p.getBoundingClientRect().top > 10);
  if (next) next.scrollIntoView({ behavior: "smooth" });
});

function updateArrow() {
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
  // Step aside when a button (e.g. "View on map") scrolls under the arrow, so it stays tappable
  const a = scrollArrow.getBoundingClientRect();
  const coversButton = [...document.querySelectorAll(".page .btn")].some((btn) => {
    const r = btn.getBoundingClientRect();
    return r.bottom > a.top - 12 && r.top < a.bottom + 12 && r.right > a.left - 12 && r.left < a.right + 12;
  });
  scrollArrow.classList.toggle("faded", atBottom || coversButton);
}
window.addEventListener("scroll", updateArrow, { passive: true });
window.addEventListener("resize", updateArrow);

// ===== Auto-scroll (only when the envelope opened by itself) =====
// Moves to the next page after a pause. The guest's first own action
// (touch, scroll, wheel, key) turns it off for the rest of the visit.
const AUTO_SCROLL_MS = 5000; // wait on most pages
const AUTO_SCROLL_LONG_MS = 8000; // wait on pages marked data-dwell="long" (event details)
const REVEAL_MS = 1200; // let the page's text fade in before the wait starts
const REST_OF_PAGE_MS = 2500; // wait after showing the rest of a page taller than the screen

let autoScrollOn = false;
let autoTimer = null;
let ourScrollUntil = 0; // scroll events before this time are our own glide

function startAutoScroll() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  autoScrollOn = true;
  ["pointerdown", "touchstart", "wheel", "keydown"].forEach((type) =>
    window.addEventListener(type, stopAutoScroll, { capture: true, passive: true })
  );
  window.addEventListener("scroll", onScrollWhileAuto, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  scheduleNext(dwellFor(currentPage()));
}

function stopAutoScroll() {
  if (!autoScrollOn) return;
  autoScrollOn = false;
  clearTimeout(autoTimer);
  ["pointerdown", "touchstart", "wheel", "keydown"].forEach((type) =>
    window.removeEventListener(type, stopAutoScroll, { capture: true })
  );
  window.removeEventListener("scroll", onScrollWhileAuto);
  document.removeEventListener("visibilitychange", onVisibility);
}

// Scrolling we didn't cause (e.g. dragging the scrollbar) also counts as the guest taking over
function onScrollWhileAuto() {
  if (Date.now() > ourScrollUntil) stopAutoScroll();
}

// Pause while the guest is in another app; restart the full wait when they return
function onVisibility() {
  clearTimeout(autoTimer);
  if (!document.hidden) scheduleNext(dwellFor(currentPage()));
}

function currentPage() {
  return [...pages].reverse().find((p) => p.offsetTop <= window.scrollY + 10) || pages[0];
}

function dwellFor(page) {
  return REVEAL_MS + (page.dataset.dwell === "long" ? AUTO_SCROLL_LONG_MS : AUTO_SCROLL_MS);
}

function scheduleNext(delay) {
  clearTimeout(autoTimer);
  autoTimer = setTimeout(advance, delay);
}

function advance() {
  if (!autoScrollOn) return;
  const page = currentPage();
  const pageBottom = page.offsetTop + page.offsetHeight;
  const viewBottom = window.scrollY + window.innerHeight;

  if (pageBottom > viewBottom + 60) {
    // Page is clearly taller than the screen: show the rest of it first
    glideTo(pageBottom - window.innerHeight);
    scheduleNext(REST_OF_PAGE_MS);
    return;
  }
  const next = pages[pages.indexOf(page) + 1];
  if (!next) return stopAutoScroll(); // last page: done
  glideTo(next.offsetTop);
  scheduleNext(dwellFor(next));
}

function glideTo(top) {
  ourScrollUntil = Date.now() + 1500; // smooth scroll finishes well within this
  window.scrollTo({ top, behavior: "smooth" });
}

// ===== Music download =====
// The <audio> starts with preload="none" so the 600 KB song doesn't compete with the envelope
// photo for bandwidth. Once the page's images have loaded, fetch it in the background so it's
// ready for the tap. (If the guest already tapped, play() has started the download itself.)
window.addEventListener("load", () => {
  if (music.paused && music.readyState === 0) {
    music.preload = "auto";
    music.load();
  }
});

// ===== Music toggle =====
music.addEventListener("error", () => (musicBtn.hidden = true));
musicBtn.addEventListener("click", () => {
  if (music.paused) music.play();
  else music.pause();
});
music.addEventListener("playing", () => (musicBtn.hidden = false));
music.addEventListener("play", () => {
  musicBtn.classList.remove("paused");
  musicBtn.setAttribute("aria-label", "Pause music");
});
music.addEventListener("pause", () => {
  musicBtn.classList.add("paused");
  musicBtn.setAttribute("aria-label", "Play music");
});

// ===== Reveal on scroll =====
const revealEls = document.querySelectorAll(".reveal");
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

// Stagger items inside each section
document.querySelectorAll(".page").forEach((page) => {
  page.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.15}s`;
  });
});

function revealVisible() {
  revealEls.forEach((el) => io.observe(el));
}

// ===== Countdown =====
const target = new Date(CONFIG[mode].start).getTime();
const cd = {
  d: document.getElementById("cd-d"),
  h: document.getElementById("cd-h"),
  m: document.getElementById("cd-m"),
  s: document.getElementById("cd-s"),
};
const pad = (n) => String(n).padStart(2, "0");

function tick() {
  const diff = target - Date.now();
  if (diff <= 0) {
    document.querySelector(".countdown").hidden = true;
    return;
  }
  const s = Math.floor(diff / 1000);
  cd.d.textContent = Math.floor(s / 86400);
  cd.h.textContent = pad(Math.floor((s % 86400) / 3600));
  cd.m.textContent = pad(Math.floor((s % 3600) / 60));
  cd.s.textContent = pad(s % 60);
}
tick();
setInterval(tick, 1000);
