// The paper jungle: two trees carry the floating logos (Prales Tech and Splat Cats), everything else is scenery.
// Every plant stands at a distance d from the camera: it is drawn 1.7/d times its near size, with its foot on the
// ground at (0.5 + 0.75/d) of the screen height, and fades into the sky colour with distance.
// Choosing a logo walks the camera forward: plants grow, slide past the sides, and new ones appear far off.
// A plant nearer than a logo that would cover it fades out, so the logos always stay in sight.
(() => {
  const NEAR = 1.7;                         // distance of the tree you walked up to
  const STEP = 2.4;                         // how far one choice walks into the jungle
  const TREES = 42, BUSHES = 34;            // scenery kept alive at a time
  const SKY = [221, 243, 234];
  // where the two logo trees stand: [x across the centre column 0…1, distance]
  const SLOTS = {
    home:      { prales: [0.28, 3.0], splatcats: [0.74, 3.4] },
    prales:    { prales: [0.35, NEAR], splatcats: [0.85, 3.8] },
    splatcats: { splatcats: [0.63, NEAR], prales: [0.17, 3.8] },
  };
  // each logo: which part of its tree box it fills (left, width, top as fractions) and its height / width
  const SIGN = { prales: { l: 0.25, w: 0.5, top: 0.36, ar: 1117 / 1402 }, splatcats: { l: 0.29, w: 0.42, top: 0.36, ar: 1 } };
  const SHADE = "#06392F";
  const PAL = {
    deep:    { b: "#0B4F3E", f: "#16775A", t: "#5A3D2B" },
    emerald: { b: "#116B4B", f: "#23935F", t: "#6E4B34" },
    lime:    { b: "#4E8F2A", f: "#7DB83A", t: "#6B5236" },
    olive:   { b: "#4A6B2A", f: "#6E9440", t: "#5F4630" },
    ocean:   { b: "#0E5A5A", f: "#1F8A7E", t: "#5B4636" },
    palm:    { b: "#5E9A2E", f: "#8CC342", t: "#8A6A45" },
    light:   { b: "#6DBE7C", f: "#A5DC93", t: "#8A6A4A" },   // the Prales tree: light, so the dark logo stands out
  };
  const SCENERY_PALS = ["deep", "emerald", "lime", "olive", "ocean", "deep", "emerald"];
  const FLOWERS = ["#E8668A", "#F2994A", "#F5C542", "#D94B4B", "#B56BE0"];

  const body = document.body;
  const scene = document.querySelector(".scene");
  const layer = document.getElementById("trees");
  const backdrop = document.getElementById("backdrop");
  const ferns = document.querySelectorAll(".fern");
  const logos = { prales: document.getElementById("tree-prales"), splatcats: document.getElementById("tree-splatcats") };
  const cards = { prales: document.getElementById("about-prales"), splatcats: document.getElementById("about-splatcats") };

  // ---------- drawing ----------
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (hex, t) => "rgb(" + rgb(hex).map((c, i) => Math.round(c + (SKY[i] - c) * t)).join(",") + ")";
  const haze = d => Math.max(0, Math.min(0.68, (d - NEAR) / 12));
  const n1 = v => v.toFixed(1);
  const dots = (list, dx = 0, dy = 0) => list.map(([x, y, r]) => `<circle cx="${n1(x + dx)}" cy="${n1(y + dy)}" r="${n1(r)}"/>`).join("");
  const blob = (cx, cy, rx, ry, n, r0, r1) => Array.from({ length: n }, () => {
    const a = Math.random() * Math.PI * 2, q = Math.sqrt(Math.random());
    return [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, R(r0, r1)];
  });
  const g = (c, inner) => `<g data-c="${c}">${inner}</g>`;
  // a long leaf pointing right from (0,0), drooping at the tip, then turned by `deg` around its base at (x,y)
  const leaf = (x, y, deg, len, wid, droop = 0.25) =>
    `<path transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(deg)})" d="M0 0Q${n1(len * 0.45)} ${n1(-wid)} ${n1(len)} ${n1(len * droop)}Q${n1(len * 0.5)} ${n1(wid * 0.6)} 0 0Z"/>`;
  // the top of what is drawn (fraction of the box height) and its half width (fraction of the box width)
  const extent = (list, extra = 0) => ({
    top: Math.max(0, Math.min(...list.map(([, y, r]) => y - r)) - extra) / 320,
    half: Math.max(...list.map(([x, , r]) => Math.abs(x - 100) + r)) / 200,
  });

  const SHAPES = {
    broad() {                                       // lumpy rain-forest tree with buttress roots and vines
      const cy = R(70, 105), rx = R(55, 80), ry = R(32, 48), top = cy + ry * 0.4;
      const back = blob(100, cy, rx, ry, 10, 20, 34), front = blob(R(85, 100), cy - 12, rx * 0.55, ry * 0.5, 5, 12, 22);
      const vines = Array.from({ length: Math.floor(R(0, 4)) }, () => {
        const x = R(100 - rx * 0.7, 100 + rx * 0.7), y = cy + ry * 0.5;
        return `<path d="M${n1(x)} ${n1(y)}q${n1(R(-8, 8))} ${n1(R(20, 40))} ${n1(R(-4, 4))} ${n1(R(45, 95))}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`;
      }).join("");
      return { svg: g("t", `<path d="M76 320Q92 314 94 292L96 ${n1(top)}h8L106 292Q108 314 124 320Z"/>`) +
        g("s", dots(back, 0, 8)) + g("b", dots(back)) + g("f", dots(front)) + g("v", vines), ...extent(back) };
    },
    emergent() {                                    // very tall tree with a flat, wide crown
      const cy = R(38, 60), back = blob(100, cy, R(70, 88), 16, 11, 13, 24), front = blob(95, cy - 6, 50, 10, 6, 9, 16);
      return { svg: g("t", `<path d="M88 320Q96 300 97 270L98 ${n1(cy + 6)}h4L103 270Q104 300 112 320Z"/>`) +
        g("s", dots(back, 0, 7)) + g("b", dots(back)) + g("f", dots(front)), ...extent(back) };
    },
    palm() {                                        // leaning trunk and a crown of drooping fronds
      const lean = R(-35, 35), tx = 100 + lean, ty = R(70, 120), fr = [];
      for (let i = 0; i < 9; i++) fr.push([R(-175, -5), R(50, 78)]);
      const fronds = (list, w) => list.map(([a, l]) => leaf(tx, ty, a, l, w, a < -90 ? -0.3 : 0.35)).join("");
      return { svg: g("t", `<path d="M95 320Q${n1(100 + lean * 0.1)} ${n1((320 + ty) / 2)} ${n1(tx - 3)} ${n1(ty)}h6Q${n1(106 + lean * 0.1)} ${n1((320 + ty) / 2)} 105 320Z"/>`) +
        g("b", fronds(fr, 13)) + g("f", fronds(fr.slice(0, 5).map(([a, l]) => [a + 8, l * 0.8]), 9)),
        top: Math.max(0, ty - 80) / 320, half: (Math.abs(lean) + 80) / 200 };
    },
    tower() {                                       // tall, dense column of foliage
      const back = [...blob(100, 60, 30, 26, 4, 22, 30), ...blob(100, 115, 42, 30, 5, 26, 34), ...blob(100, 170, 50, 28, 5, 26, 34)];
      const front = blob(90, 100, 26, 70, 6, 12, 20);
      return { svg: g("t", `<path d="M90 320C94 280 96 240 97 200h6c1 40 3 80 7 120z"/>`) +
        g("s", dots(back, 0, 8)) + g("b", dots(back)) + g("f", dots(front)), ...extent(back) };
    },
    bush() {
      const back = blob(100, 292, R(45, 80), R(14, 24), 9, 14, 26), front = blob(92, 284, 40, 10, 4, 9, 16);
      return { svg: g("s", dots(back, 0, 6)) + g("b", dots(back)) + g("f", dots(front)), ...extent(back) };
    },
    flowers() {                                     // a bush dotted with flowers
      const back = blob(100, 290, R(45, 70), R(16, 24), 9, 14, 26), front = blob(92, 282, 36, 10, 4, 9, 16);
      const fl = blob(100, 280, 55, 22, 11, 2.5, 3.8);
      return { svg: g("s", dots(back, 0, 6)) + g("b", dots(back)) + g("f", dots(front)) + g("x", dots(fl)), ...extent(back), flower: pick(FLOWERS) };
    },
    fernbush() {                                    // a fan of long leaves from the ground
      const fr = Array.from({ length: 9 }, () => [R(-165, -15), R(55, 100)]);
      return { svg: g("b", fr.map(([a, l]) => leaf(100, 318, a, l, 10, a < -90 ? -0.25 : 0.25)).join("")) +
        g("f", fr.slice(0, 4).map(([a, l]) => leaf(100, 318, a + 6, l * 0.75, 7)).join("")), top: 205 / 320, half: 0.5 };
    },
    banana() {                                      // a short stem with a few huge leaves
      const top = R(225, 255), lv = Array.from({ length: 5 }, () => [R(-165, -15), R(60, 95)]);
      return { svg: g("t", `<path d="M96 320L98 ${n1(top)}h5L105 320Z"/>`) +
        g("b", lv.map(([a, l]) => leaf(100, top, a, l, 22, a < -90 ? -0.3 : 0.3)).join("")) +
        g("f", lv.slice(0, 2).map(([a, l]) => leaf(100, top, a + 5, l * 0.8, 15)).join("")), top: (top - 95) / 320, half: 0.5 };
    },
    logo() {                                        // the trees that carry the logos: a fixed, compact crown
      const back = [[100, 60, 50], [55, 85, 36], [145, 85, 36], [75, 110, 30], [125, 110, 30], [100, 40, 40]];
      const front = [[85, 70, 26], [118, 64, 28], [100, 45, 24]];
      return { svg: g("t", `<path d="M78 320Q92 314 94 292L96 100h8L106 292Q108 314 122 320Z"/>`) +
        g("s", dots(back, 0, 8)) + g("b", dots(back)) + g("f", dots(front)), ...extent(back) };
    },
  };
  const TREE_KINDS = ["broad", "broad", "broad", "emergent", "palm", "palm", "tower"];
  const BUSH_KINDS = ["bush", "bush", "flowers", "fernbush", "banana", "banana"];

  function makePlant(kind, palName) {
    const s = SHAPES[kind](), el = document.createElement("div");
    el.className = "tree";
    el.innerHTML = `<svg viewBox="0 0 200 320" aria-hidden="true">${s.svg}</svg>`;
    if (Math.random() < 0.5 && kind !== "logo") el.querySelector("svg").style.transform = "scaleX(-1)";
    const pal = { ...PAL[kind === "palm" ? "palm" : palName], x: s.flower || "#F5C542" };
    return { el, top: s.top, half: s.half, pal, parts: [...el.querySelectorAll("[data-c]")] };
  }
  function paint(p, d) {
    const t = haze(d);
    for (const part of p.parts) {
      const c = part.dataset.c;
      if (c === "v") part.style.color = mix(p.pal.b, t);
      else part.style.fill = mix(c === "s" ? SHADE : p.pal[c], t);
    }
  }

  // ---------- placing ----------
  let W, H, TW, view = null, camZ = 0;
  const scenery = [];
  const logoPlants = {};

  function measure() {
    W = innerWidth; H = innerHeight; TW = H * 200 / 320;
    document.documentElement.style.setProperty("--tw", TW + "px");
    // a wall of distant jungle along the horizon, so no gaps show the sky between far trees
    const wall = (y0, y1, r0, r1, color) => {
      let s = "", x = -20;
      while (x < W + 20) { const r = R(r0, r1) * H; s += `<circle cx="${n1(x)}" cy="${n1(H * R(y0, y1))}" r="${n1(r)}"/>`; x += r * 1.1; }
      return `<g fill="${color}">${s}<rect x="0" y="${n1(H * y1)}" width="${W}" height="${n1(H * (0.52 - y1))}"/></g>`;
    };
    backdrop.setAttribute("viewBox", `0 0 ${W} ${H}`);
    backdrop.innerHTML = wall(0.33, 0.40, 0.04, 0.08, "#B9E2CE") + wall(0.40, 0.45, 0.03, 0.06, "#9DD3B9") + wall(0.46, 0.49, 0.02, 0.04, "#86C7A8");
  }

  // a plant's box on screen, for its distance d, foot at x, and size
  function box(x, d, size = 1) {
    const k = NEAR / d * size, foot = H * (0.5 + 0.75 / d);
    return { x, k, foot, w: TW * k, h: H * k, top: foot - H * k };
  }
  function place(el, b) {
    el.style.transform = `translate(${b.x - TW / 2}px, ${b.foot - H}px) scale(${b.k})`;
  }
  const depth = d => Math.round(3000 - d * 60);

  function addScenery(kind, z, x, fadeIn) {
    const p = makePlant(kind, pick(SCENERY_PALS));
    Object.assign(p, { kind, z, x, size: BUSH_KINDS.includes(kind) ? R(0.7, 1.2) : R(0.8, 1.2) });
    layer.prepend(p.el);
    scenery.push(p);
    if (fadeIn) {                                   // appear in the distance without sliding in
      p.el.style.opacity = 0; p.el.style.transition = "none";
      drawPlant(p, []);
      p.el.getBoundingClientRect();
      p.el.style.transition = "";
    }
    return p;
  }
  // x is in screen widths at distance 1: a plant drifts outwards as the camera gets closer
  const spawnX = (d, minOff) => {
    const side = Math.random() < 0.5 ? -1 : 1;
    return side * R(minOff, 0.62) * d;
  };

  // signs[]: screen rectangles of the logos, with their distance; a nearer plant over one of them steps aside
  function drawPlant(p, signs) {
    const d = Math.max(p.z - camZ, 0.05), b = box(W / 2 + p.x * W / d, d, p.size);
    place(p.el, b);
    paint(p, d);
    p.el.style.zIndex = depth(d);
    const l = b.x - p.half * b.w, r = b.x + p.half * b.w, t = b.top + p.top * b.h;
    const covers = signs.some(s => d < s.d && l < s.r && r > s.l && t < s.b && b.foot > s.t);
    if (!p.dead) p.el.style.opacity = covers ? 0 : 1;
  }

  function draw() {
    const C = Math.min(W, H * 0.8), left = (W - C) / 2, signs = [];
    for (const id in logos) {
      const [x, d] = SLOTS[view][id], b = box(left + x * C, d), sg = SIGN[id], p = logoPlants[id];
      place(p.el, b);
      paint(p, d);
      p.el.style.zIndex = depth(d);
      p.el.classList.toggle("far", view !== "home" && id !== view);
      const sl = b.x - b.w / 2 + sg.l * b.w, st = b.top + sg.top * b.h, sw = sg.w * b.w, m = 10;
      signs.push({ d, l: sl - m, r: sl + sw + m, t: st - m, b: st + sw * sg.ar + m });
    }
    scenery.forEach(p => drawPlant(p, signs));
  }

  function walk() {                                 // one step deeper into the jungle
    camZ += STEP;
    for (const p of scenery.slice()) {
      if (p.z - camZ < 1.1) {
        p.dead = true; p.el.style.opacity = 0;
        scenery.splice(scenery.indexOf(p), 1);
        setTimeout(() => p.el.remove(), 1500);
      }
    }
    const count = list => scenery.filter(p => list.includes(p.kind)).length;
    while (count(TREE_KINDS) < TREES) { const z = camZ + R(10, 22); addScenery(pick(TREE_KINDS), z, spawnX(z - camZ, 0), true); }
    while (count(BUSH_KINDS) < BUSHES) { const z = camZ + R(8, 14); addScenery(pick(BUSH_KINDS), z, spawnX(z - camZ, 0), true); }
    for (const f of ferns) { f.classList.remove("pass"); void f.offsetWidth; f.classList.add("pass"); }
  }

  function go(next, animate) {
    if (next === view) return;
    if (animate) walk();
    view = next;
    body.dataset.view = view;
    scene.scrollLeft = 0; scene.scrollTop = 0;   // a focused logo must not scroll the jungle sideways
    for (const id in cards) cards[id].hidden = id !== view;
    draw();
    if (view !== "home") {
      const sign = logos[view].querySelector(".sign");
      sign.classList.remove("kick"); void sign.offsetWidth; sign.classList.add("kick");
    }
    if (animate) scrollTo({ top: 0, behavior: "smooth" });
  }

  const fromHash = () => (location.hash === "#prales" || location.hash === "#splatcats") ? location.hash.slice(1) : "home";

  // ---------- start ----------
  for (const id in logos) {
    const p = makePlant("logo", id === "prales" ? "light" : "emerald");
    logos[id].insertBefore(p.el.firstChild, logos[id].firstChild);
    p.el = logos[id]; p.parts = [...p.el.querySelectorAll("[data-c]")];
    logoPlants[id] = p;
  }
  measure();
  const plant = (kind, z, minOff) => addScenery(kind, z, spawnX(z, minOff), false);
  // more plants in the middle distance, where the jungle is seen best
  for (let i = 0; i < TREES; i++) { const z = 2.2 + 20 * Math.random() ** 1.5; plant(pick(TREE_KINDS), z, z < 4 ? 0.3 : 0); }
  for (let i = 0; i < BUSHES; i++) { const z = 2.1 + 12 * Math.random() ** 1.3; plant(pick(BUSH_KINDS), z, z < 3 ? 0.28 : 0); }
  body.classList.add("no-anim");
  go("home", false);
  setTimeout(() => {
    body.classList.remove("no-anim");
    const start = fromHash();
    if (start !== "home") setTimeout(() => go(start, true), 350);   // a link to a logo walks up to it
  }, 50);

  addEventListener("hashchange", () => go(fromHash(), true));
  let resizing, lastW = 0, lastH = 0;
  addEventListener("resize", () => {
    if (Math.abs(innerWidth - lastW) < 2 && Math.abs(innerHeight - lastH) < 80) return;  // ignore the phone's toolbar sliding
    lastW = innerWidth; lastH = innerHeight;
    body.classList.add("no-anim"); measure(); draw();
    clearTimeout(resizing); resizing = setTimeout(() => body.classList.remove("no-anim"), 100);
  });
  lastW = innerWidth; lastH = innerHeight;
})();
