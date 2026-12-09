(() => {
  const S = window.SITE;
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "");

  /* ---------- LED dot-matrix ticker ---------- */
  const FONT = {
    Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
    U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
    S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
    T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    N: ["#...#", "##..#", "#.#.#", "#.#.#", "#..##", "#...#", "#...#"],
    W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
    A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
    D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
    H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
    L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
    M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
    P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
    R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
    V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
    "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
    "♥": [".....", ".#.#.", "#####", "#####", ".###.", "..#..", "....."],
    " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  };
  // static board: dim dots fill the whole width, text centered and twinkling
  function ledBoard(text, width) {
    const P = width < 380 ? 3 : 4, R = P * 0.4, PAD = 2, H = (7 + PAD * 2) * P;
    const cols = [], colColor = [];
    let n = 0;                                                // letter counter (spaces skipped) → neon color cycle
    [...text.toUpperCase()].forEach((ch, i) => {
      if (i) { cols.push(Array(7).fill(false)); colColor.push(0); }   // 1 column gap between letters
      const g = FONT[ch] || FONT[" "];
      const color = ch === " " ? 0 : n++ % 4;
      for (let c = 0; c < 5; c++) { cols.push(g.map((row) => row[c] === "#")); colColor.push(color); }
    });
    const tw = cols.length * P;
    const x0 = Math.floor((width - tw) / 2 / P) * P;          // snap text to the dot grid
    const groups = {};                                        // by neon color
    cols.forEach((col, x) => col.forEach((on, y) => {
      if (!on) return;
      const k = colColor[x];
      groups[k] = (groups[k] || "") + `<circle cx="${x0 + x * P + P / 2}" cy="${(y + PAD) * P + P / 2}" r="${R}"/>`;
    }));
    return `<svg class="led-board" width="100%" height="${H}">
      <defs><pattern id="ledOff" width="${P}" height="${P}" patternUnits="userSpaceOnUse"><circle cx="${P / 2}" cy="${P / 2}" r="${R}" class="led-off"/></pattern></defs>
      <rect width="100%" height="${H}" fill="url(#ledOff)"/>
      ${Object.entries(groups).map(([c, g]) => `<g class="led-on c${c}">${g}</g>`).join("")}
    </svg>`;
  }
  const board = $("#ticker");
  const drawBoard = () => { board.innerHTML = ledBoard(S.ticker, board.clientWidth); };
  drawBoard();
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(drawBoard, 120); });

  // light show: all on/off ×2 → random sparkle → repeat
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const BLINK = [["on", 450], ["off", 350], ["on", 450], ["off", 350]];
    const SPARKLE_MS = 3600, SPARKLE_TICK = 90;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const dots = () => board.querySelectorAll(".led-on circle");
    const clearDots = () => dots().forEach((d) => d.classList.remove("dim"));
    (async function show() {
      for (;;) {
        clearDots();
        for (const [state, ms] of BLINK) { board.classList.toggle("all-off", state === "off"); await wait(ms); }
        board.classList.remove("all-off");
        for (let t = 0; t < SPARKLE_MS; t += SPARKLE_TICK) {
          dots().forEach((d) => d.classList.toggle("dim", Math.random() < 0.3));
          await wait(SPARKLE_TICK);
        }
      }
    })();
  }

  /* ---------- newest release ---------- */
  const r = S.release;
  if (r) {
    $("#feature").innerHTML = `
      <a class="cover" href="${esc(r.link)}"${ext(r.link)}><img src="${esc(r.cover)}" alt="${esc(r.title)} 커버"></a>
      <div class="info">
        <p class="info-title">${esc(r.title)}</p>
        <dl>
          <dt>Artist</dt><dd>the deep</dd>
          <dt>Status</dt><dd>${esc(r.year)}</dd>
        </dl>
        <a class="linkbtn hot" href="${esc(r.link)}"${ext(r.link)}><img class="px" src="assets/px/disc.svg" alt="" width="24" height="24"><span>${esc(r.type.toUpperCase())}</span><span class="lb-arrow" aria-hidden="true">▶</span></a>
      </div>`;
  }
})();

