// Birds over the jungle. Small flocks cross the sky behind the trees. Now and then a big toucan flies close in
// front of them: tap it and it poops, and the dropping splats onto the screen, where it stays until the page reloads.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const TOUCAN_FIRST = [3500, 6500];        // ms until the first toucan
  const TOUCAN_EVERY = [15000, 30000];      // ms between toucans
  const FLOCK_EVERY = [2500, 6500];         // ms between flocks of small birds

  const R = (a, b) => a + Math.random() * (b - a);
  const scene = document.querySelector(".scene"), trees = scene.querySelector(".trees");
  const far = document.createElement("div"), near = document.createElement("div"), glass = document.createElement("div");
  far.className = "birds-far"; near.className = "birds-near"; glass.className = "glass";
  trees.before(far); trees.after(near); document.body.append(glass);

  // ---------- small birds, far away ----------
  const SMALL = `<svg viewBox="0 0 40 20" aria-hidden="true"><path d="M2 9Q10 0 20 10Q30 0 38 9" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function flock() {
    if (!document.hidden) {
      const n = 1 + Math.floor(Math.random() * 4), dir = Math.random() < 0.5 ? 1 : -1;
      const y = R(0.05, 0.34) * innerHeight, size = R(14, 26), dur = R(14000, 22000) * (innerWidth / 700 + 0.4);
      for (let i = 0; i < n; i++) {
        const b = document.createElement("div"), lag = i * R(25, 60);
        b.className = "bird";
        b.style.width = size * R(0.8, 1.1) + "px";
        b.innerHTML = SMALL;
        b.firstChild.style.animationDuration = R(0.3, 0.55) + "s";
        far.append(b);
        const x0 = dir > 0 ? -60 - lag : innerWidth + 60 + lag, x1 = dir > 0 ? innerWidth + 60 : -60, yy = y + R(-25, 25);
        b.animate([{ transform: `translate(${x0}px, ${yy}px)` }, { transform: `translate(${x1}px, ${yy + R(-40, 40)}px)` }],
          { duration: dur * R(0.92, 1.08), easing: "linear", fill: "both" }).onfinish = () => b.remove();
      }
    }
    setTimeout(flock, R(...FLOCK_EVERY));
  }

  // ---------- the toucan ----------
  const TOUCAN = `<svg viewBox="0 0 200 120" aria-hidden="true">
    <path d="M58 66L6 82l8-15-9-13 53 2z" fill="#14181A"/>
    <ellipse cx="66" cy="76" rx="11" ry="5" fill="#E8463A"/>
    <ellipse cx="88" cy="62" rx="46" ry="25" fill="#1E2326"/>
    <ellipse cx="124" cy="61" rx="15" ry="17" fill="#FFE27A"/>
    <circle cx="132" cy="46" r="19" fill="#1E2326"/>
    <path d="M145 35C168 27 192 33 198 50C188 57 166 60 147 58z" fill="#F2A81D"/>
    <path d="M146 36C168 29 189 34 196 45C180 40 162 40 147 43z" fill="#7BC043"/>
    <path d="M186 38C193 42 197 46 198 50C193 54 187 56 182 57z" fill="#D94B4B"/>
    <path d="M147 50C165 50 182 51 197 51" fill="none" stroke="#14181A" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="138" cy="42" r="6.5" fill="#7FD6C2"/><circle cx="139" cy="42" r="3" fill="#111"/><circle cx="140" cy="41" r="1" fill="#fff"/>
    <g class="wing"><path d="M102 52C90 20 62 6 34 12C52 25 64 40 74 58z" fill="#2E363A"/><path d="M98 52C86 30 66 20 48 21" fill="none" stroke="#4A555B" stroke-width="3" stroke-linecap="round"/></g>
  </svg>`;

  function toucan() {
    const bird = document.createElement("button"), dir = Math.random() < 0.5 ? 1 : -1;
    bird.className = "toucan"; bird.type = "button"; bird.setAttribute("aria-label", "Toucan");
    bird.innerHTML = `<span class="flip" style="transform:scaleX(${dir})">${TOUCAN}</span>`;
    near.append(bird);
    const w = bird.offsetWidth, h = bird.offsetHeight, y0 = R(0.08, 0.28) * innerHeight, drift = R(-40, 40);
    const x0 = dir > 0 ? -w - 20 : innerWidth + 20, x1 = dir > 0 ? innerWidth + 20 : -w - 20;
    const frames = Array.from({ length: 9 }, (_, i) => {
      const t = i / 8, y = y0 + Math.sin(t * Math.PI * 2.5) * h * 0.18 + t * drift;
      return { transform: `translate(${x0 + (x1 - x0) * t}px, ${y}px) rotate(${Math.cos(t * Math.PI * 2.5) * -4 * dir}deg)` };
    });
    const flight = bird.animate(frames, { duration: 5200 + innerWidth * 3, easing: "linear", fill: "both" });
    flight.onfinish = () => bird.remove();

    let last = 0;
    const tapped = () => {
      const now = performance.now();
      if (now - last < 350) return;
      last = now;
      poop(bird, dir);
      flight.playbackRate = Math.min(flight.playbackRate * 1.5, 3);   // and off it goes, pleased with itself
      bird.classList.remove("happy"); void bird.offsetWidth; bird.classList.add("happy");
    };
    bird.addEventListener("pointerdown", e => { e.preventDefault(); tapped(); });
    bird.addEventListener("click", e => { if (e.detail === 0) tapped(); });   // keyboard
  }
  function sendToucan() {
    if (!document.hidden) toucan();
    setTimeout(sendToucan, R(...TOUCAN_EVERY));
  }

  // ---------- poop and splats ----------
  function poop(bird, dir) {
    const r = bird.getBoundingClientRect();
    const sx = r.left + r.width * (dir > 0 ? 0.3 : 0.7), sy = r.top + r.height * 0.72;
    const tx = sx + R(-30, 30), ty = Math.min(sy + R(70, 170), innerHeight * 0.88);
    const drop = document.createElement("div");
    drop.className = "drop";
    glass.append(drop);
    // it falls towards you: down a little, and growing as it gets close
    drop.animate([{ transform: `translate(${sx}px, ${sy}px) scale(.5)` }, { transform: `translate(${tx}px, ${ty}px) scale(3.4)` }],
      { duration: 620, easing: "cubic-bezier(.55, 0, .9, .55)", fill: "forwards" }).onfinish = () => { drop.remove(); splat(tx, ty); };
  }

  // a smooth closed blob through points around (cx, cy)
  function blobPath(cx, cy, n, r0, r1, spikes) {
    const p = Array.from({ length: n }, (_, i) => {
      const a = i / n * Math.PI * 2 + R(-0.08, 0.08), r = Math.random() < spikes ? R(r1, r1 * 1.35) : R(r0, r1);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], f = v => v.toFixed(1);
    let d = `M${mid(p[n - 1], p[0]).map(f).join(" ")}`;
    p.forEach((q, i) => { d += `Q${q.map(f).join(" ")} ${mid(q, p[(i + 1) % n]).map(f).join(" ")}`; });
    return d + "Z";
  }
  function splat(x, y) {
    const size = R(110, 175), el = document.createElement("div");
    el.className = "splat";
    Object.assign(el.style, { left: x + "px", top: y + "px", width: size + "px", height: size + "px" });
    const specks = Array.from({ length: 7 }, () => {
      const a = R(0, Math.PI * 2), d = R(44, 60);
      return `<circle cx="${(50 + Math.cos(a) * d).toFixed(1)}" cy="${(50 + Math.sin(a) * d).toFixed(1)}" r="${R(1.8, 4.5).toFixed(1)}"/>`;
    }).join("");
    el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true" style="rotate:${R(0, 360).toFixed(0)}deg">
      <g fill="#F4F3EA">${specks}<path d="${blobPath(50, 50, 20, 28, 37, 0.3)}"/></g>
      <path d="${blobPath(50, 50, 16, 20, 26, 0.15)}" fill="#E4E3D6"/>
      <path d="${blobPath(R(44, 56), R(44, 56), 9, 3.5, 6.5, 0.3)}" fill="#6A6C52"/>
      <g fill="#7E8064">${Array.from({ length: 3 }, () => `<circle cx="${R(36, 64).toFixed(1)}" cy="${R(36, 64).toFixed(1)}" r="${R(1.2, 2.4).toFixed(1)}"/>`).join("")}</g>
      <path d="${blobPath(R(38, 46), R(38, 46), 8, 3, 5, 0)}" fill="#FFFFFF" opacity=".8"/>
    </svg>`;
    for (let i = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++) {   // a slow drip or three down the glass
      const drip = document.createElement("i");
      drip.className = "drip";
      Object.assign(drip.style, { left: R(30, 66) + "%", width: R(6, 10) + "px", animationDuration: R(4, 8) + "s" });
      drip.style.setProperty("--len", R(25, 75) + "px");
      el.append(drip);
    }
    glass.append(el);
  }

  flock();
  setTimeout(sendToucan, R(...TOUCAN_FIRST));
})();
