function beginEntrance() {
  document.body.classList.add("play");
}
if (document.fonts && document.fonts.load) {
  Promise.race([
    document.fonts.load('400 180px "Great Vibes"'),
    new Promise((resolve) => setTimeout(resolve, 1400)),
  ]).then(beginEntrance);
} else {
  beginEntrance();
}

const house = [
  ["photos/cottage-night.jpg", "The cottage at dusk, lights along the garden path", "The stay", "center 48%"],
  ["photos/ridge.jpg", "The house on the ridge above the valley", "The ridge", "center 40%"],
  ["photos/hero.jpg", "The verandah in daylight", "By day", "center 55%"],
  ["photos/verandah-night.jpg", "The verandah lit at night", "The verandah", "center center"],
  ["photos/valley.jpg", "Dusk over the valley", "The valley"],
  ["photos/snow.jpg", "The cottage in winter snow", "Winter"],
  ["photos/garden.jpg", "Garden path and trees beside the house", "The garden"],
  ["photos/blue-ridge.jpg", "Blue ridges beyond the cottage", "The ranges"],
];

const land = [
  ["photos/sunset.jpg", "Sunset over layered hills", "The sky goes gold from the garden, then the valley drops into blue."],
  ["photos/sunrise.jpg", "Sunrise on the ranges", "Mornings start before the house is busy. The ridges catch the light first."],
  ["photos/orchard.jpg", "Fruit on the trees", "Apple, apricot, peach and walnut grow around the cottage."],
  ["photos/fruit.jpg", "Peaches on the branch", "In season the orchard is the walk, and the walk is enough."],
  ["photos/meal.jpg", "A meal at a table on the terrace", "Meals can stay outside, with the hills still in the frame."],
  ["photos/table.jpg", "Table and umbrella in the garden", "A bright, warm place to sit, talk, or let the afternoon pass."],
  ["photos/porch.jpg", "A chair on the verandah", "The verandah is for the hour that does not need a plan."],
  ["photos/quiet.jpg", "Someone sitting on the open hill", "Some hours are just the view and a place to sit."],
  ["photos/lights.jpg", "Valley towns lit at night", "After dark the valley towns turn their lights on below the ridge."],
  ["photos/stars.jpg", "A starry sky above the hills", "On a clear night the sky is as much the stay as the room."],
  ["photos/forest.jpg", "Forested slope near Mukteshwar", "The slopes around Darima stay thick and green."],
  ["photos/mist.jpg", "Mist in the valley", "Some mornings the valley keeps its mist, and the house sits above it."],
  ["photos/longview.jpg", "A long view of the ranges", "The long view is the reason the days slow down."],
  ["photos/dusk.jpg", "Dusk layers of hills", "Dusk stacks the ranges, one blue behind another."],
  ["photos/night-road.jpg", "A lane at night", "The lane home is short, dark, and quiet."],
];

function mountStage(root, slides, mode) {
  const main = root.querySelector(".stage-main");
  const next = root.querySelector(".stage-next");
  const label = root.querySelector(".stage-label");
  const count = root.querySelector(".count");
  const caption = root.querySelector(".stage-caption");
  let i = 0;
  let token = 0;

  function show(n) {
    i = (n + slides.length) % slides.length;
    const cur = slides[i];
    const upcoming = slides[(i + 1) % slides.length];
    const my = ++token;
    main.classList.add("fading");
    const apply = () => {
      if (my !== token) return;
      main.src = cur[0];
      main.alt = cur[1];
      main.style.objectPosition = cur[3] || "center center";
      next.src = upcoming[0];
      next.alt = upcoming[1];
      if (mode === "caption") {
        if (label) label.textContent = "The land";
        if (caption) caption.textContent = cur[2];
      } else if (label) {
        label.textContent = cur[2];
      }
      count.textContent = `${i + 1}/${slides.length}`;
      main.classList.remove("fading");
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) apply();
    else setTimeout(apply, 160);
  }

  root.querySelectorAll(".arrows button").forEach((btn) => {
    btn.addEventListener("click", () => show(i + Number(btn.dataset.dir)));
  });
  next.addEventListener("click", () => show(i + 1));
  let startX = 0;
  root.addEventListener("touchstart", (e) => { startX = e.changedTouches[0].clientX; }, { passive: true });
  root.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
  });
  show(0);
}

function mountRail(scroller, bar) {
  const fill = bar ? bar.querySelector("span") : null;
  const buttons = [...scroller.parentElement.querySelectorAll(".rail-nav [data-rail-dir]")];
  const update = () => {
    const max = scroller.scrollWidth - scroller.clientWidth;
    const ratio = max > 0 ? scroller.scrollLeft / max : 0;
    if (fill) {
      const width = Math.max(18, (scroller.clientWidth / scroller.scrollWidth) * 100);
      fill.style.width = width + "%";
      fill.style.marginLeft = ratio * (100 - width) + "%";
    }
    buttons.forEach((btn) => {
      const dir = Number(btn.dataset.railDir);
      btn.disabled = dir < 0 ? scroller.scrollLeft <= 2 : scroller.scrollLeft >= max - 2;
    });
  };
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = scroller.querySelector(".card");
      const gap = parseFloat(getComputedStyle(scroller).gap) || 16;
      const step = (card ? card.getBoundingClientRect().width : 300) + gap;
      scroller.scrollBy({ left: Number(btn.dataset.railDir) * step, behavior: "smooth" });
    });
  });
  scroller.addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
}

const menu = document.querySelector(".menu");
const menuBtn = document.querySelector(".menu-btn");
function setMenu(open) {
  menu.classList.toggle("open", open);
  document.body.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.style.overflow = open ? "hidden" : "";
  tone();
}
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

function tone() {
  const stack = document.elementsFromPoint(88, 42);
  const media = stack.some((el) => el.closest && el.closest(".hero, .stage-frame, .band, .footer, .panel"));
  document.body.classList.toggle("on-media", media && !document.body.classList.contains("menu-open"));
}
addEventListener("scroll", tone, { passive: true });
addEventListener("resize", tone);
tone();

function mountPin(root) {
  const slides = [...root.querySelectorAll(".story")];
  const count = root.querySelector(".pin-count");
  const update = () => {
    const total = root.offsetHeight - innerHeight;
    const passed = Math.min(Math.max(-root.getBoundingClientRect().top, 0), Math.max(total, 0));
    const p = total > 0 ? passed / total : 0;
    const i = Math.min(slides.length - 1, Math.floor(p * slides.length * 0.999));
    slides.forEach((slide, n) => slide.classList.toggle("is-on", n === i));
    if (count) count.textContent = `${i + 1} / ${slides.length}`;
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
}

mountPin(document.querySelector("#story"));
mountStage(document.querySelector("#house"), house, "label");
mountStage(document.querySelector("#land"), land, "caption");
document.querySelectorAll("[data-rail]").forEach((rail) => {
  mountRail(rail, rail.nextElementSibling);
});
