document.documentElement.classList.add("js");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;

// 滚动进场
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
}), { threshold: 0.1 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// 能力列表：图标跟随鼠标转动（唯一保留的 3D 效果）
document.querySelectorAll(".do__row").forEach((row) => {
  const ico = row.querySelector(".ico__stack");
  row.addEventListener("pointermove", (e) => {
    const r = row.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    if (ico && !reduce) { ico.style.setProperty("--ix", `${x * 40}deg`); ico.style.setProperty("--iy", `${-y * 30}deg`); }
  });
  row.addEventListener("pointerleave", () => {
    if (ico) { ico.style.setProperty("--ix", "0deg"); ico.style.setProperty("--iy", "0deg"); }
  });
});

// 横向画廊：鼠标拖动
document.querySelectorAll("[data-drag]").forEach((rail) => {
  let down = false, sx = 0, sl = 0, moved = 0;
  rail.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    moved = Math.abs(e.clientX - sx);
    if (moved > 5) rail.classList.add("is-drag");
    rail.scrollLeft = sl - (e.clientX - sx);
  });
  addEventListener("pointerup", () => { down = false; setTimeout(() => rail.classList.remove("is-drag"), 0); });
  rail.addEventListener("click", (e) => { if (moved > 5) e.preventDefault(); }, true);
});

// 右侧导航：高亮块跟随当前所在板块
const nav = document.querySelector(".side-nav");
if (nav) {
  const ind = nav.querySelector(".side-nav__ind");
  const links = [...nav.querySelectorAll("a")];
  const secs = links.map((a) => document.querySelector(a.getAttribute("href")));
  let cur = -1, first = true;
  const place = () => {
    const a = links[cur]; if (!a) return;
    if (first) { ind.classList.add("no-anim"); requestAnimationFrame(() => requestAnimationFrame(() => ind.classList.remove("no-anim"))); first = false; }
    ind.style.transform = `translateY(${a.offsetTop}px)`;
    ind.style.height = `${a.offsetHeight}px`;
  };
  const spy = () => {
    const line = innerHeight * 0.4;
    let i = 0;
    secs.forEach((s, k) => { if (s && s.getBoundingClientRect().top <= line) i = k; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = secs.length - 1;
    if (i !== cur) { cur = i; links.forEach((a, k) => a.classList.toggle("is-active", k === i)); }
    place();
  };
  addEventListener("scroll", spy, { passive: true }); addEventListener("resize", spy);
  nav.addEventListener("transitionend", place); nav.addEventListener("mouseleave", () => setTimeout(place, 460));
  spy();
}

// 第一屏：鼠标左右移动时，照片出现轻微拖影
const ghost = document.querySelector(".hero__ghost"), heroEl = document.querySelector(".hero");
if (ghost && heroEl && !reduce) {
  let energy = 0, lx = null, dir = 1;
  heroEl.addEventListener("pointermove", (e) => {
    if (lx !== null) { const d = e.clientX - lx; energy = Math.min(energy + Math.abs(d) * 0.3, 60); if (d) dir = Math.sign(d); }
    lx = e.clientX;
  });
  heroEl.addEventListener("pointerleave", () => { lx = null; });
  (function loop() {
    energy *= 0.93;
    if (heroEl.getBoundingClientRect().bottom > 0) {
      ghost.style.setProperty("--gx", `${(dir * (2 + energy * 0.3)).toFixed(1)}px`);
      ghost.style.setProperty("--go", (0.06 + energy / 320).toFixed(3));
    }
    requestAnimationFrame(loop);
  })();
}

// 能力标签：随滚动从左侧依次滑入
const grid = document.querySelector(".do__grid");
if (grid) {
  const tags = [...grid.querySelectorAll(".do__tag")];
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  const slide = () => {
    const r = grid.getBoundingClientRect();
    const p = (innerHeight - r.top) / (innerHeight * 0.75 + r.height * 0.3);
    tags.forEach((t, i) => {
      const k = reduce ? 1 : ease(Math.min(Math.max((p - i * 0.14) / 0.55, 0), 1));
      t.style.setProperty("--sx", `${(-(1 - k) * 110).toFixed(2)}vw`);
      t.style.setProperty("--so", (0.15 + k * 0.85).toFixed(3));
    });
  };
  addEventListener("scroll", slide, { passive: true }); addEventListener("resize", slide); slide();
}

// 大标题自动撑满一行（多算几轮，避免箭头等字符宽度误差）
const fit = () => document.querySelectorAll("[data-fit]").forEach((el) => {
  const w = el.parentElement.clientWidth;
  let size = 100;
  for (let k = 0; k < 3; k++) {
    el.style.fontSize = `${size}px`;
    size = size * w / el.getBoundingClientRect().width;
  }
  el.style.fontSize = `${Math.floor(size * 0.97)}px`;
});
fit(); addEventListener("resize", fit); addEventListener("load", fit); document.fonts && document.fonts.ready.then(fit);

// 鼠标影子：光标经过图片时，影子覆盖的区域变成单色网点
if (fine && !reduce) document.querySelectorAll("main figure:not(.hero__photo):not(.f-doc)").forEach((fig) => {
  const img = fig.querySelector("img"); if (!img) return;
  let ht = null, on = false, tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  const step = () => {
    cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
    fig.style.setProperty("--mx", `${cx.toFixed(1)}px`); fig.style.setProperty("--my", `${cy.toFixed(1)}px`);
    raf = on || Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5 ? requestAnimationFrame(step) : 0;
  };
  fig.addEventListener("pointerenter", (e) => {
    if (!ht) {
      ht = document.createElement("span"); ht.className = "ht"; ht.setAttribute("aria-hidden", "true");
      ht.innerHTML = '<span class="ht__in"><span class="ht__img"></span><span class="ht__dots"></span></span>';
      const hi = ht.querySelector(".ht__img");
      hi.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      hi.style.backgroundPosition = getComputedStyle(img).objectPosition;
      fig.appendChild(ht);
    }
    const r = fig.getBoundingClientRect();
    cx = tx = e.clientX - r.left; cy = ty = e.clientY - r.top;
    on = true; fig.classList.add("ht-on"); if (!raf) raf = requestAnimationFrame(step);
  });
  fig.addEventListener("pointermove", (e) => { const r = fig.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; });
  fig.addEventListener("pointerleave", () => { on = false; fig.classList.remove("ht-on"); });
});
