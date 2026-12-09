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
  function ledStrip(text, id) {
    const P = 4, R = 1.6, PAD = 2, ROWS = 7 + PAD * 2;      // pitch, dot radius, padding rows
    const cols = [];
    [...`${text.toUpperCase()}  ♥  `].forEach((ch) => {
      const g = FONT[ch] || FONT[" "];
      for (let c = 0; c < 5; c++) cols.push(g.map((row) => row[c] === "#"));
      cols.push(Array(7).fill(false));                        // 1 column gap between letters
    });
    const reps = Math.max(2, Math.ceil(220 / cols.length));   // make one strip wider than the window
    const all = Array.from({ length: reps }, () => cols).flat();
    const W = all.length * P, H = ROWS * P;
    const groups = ["", "", ""];
    all.forEach((col, x) => col.forEach((on, y) => {
      if (on) groups[(x * 7 + y * 3) % 3] += `<circle cx="${x * P + P / 2}" cy="${(y + PAD) * P + P / 2}" r="${R}"/>`;
    }));
    return `<svg class="led-strip" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMinYMid meet">
      <defs><pattern id="${id}" width="${P}" height="${P}" patternUnits="userSpaceOnUse"><circle cx="${P / 2}" cy="${P / 2}" r="${R}" class="led-off"/></pattern></defs>
      <rect width="${W}" height="${H}" fill="url(#${id})"/>
      ${groups.map((g, i) => `<g class="led-on tw${i}">${g}</g>`).join("")}
    </svg>`;
  }
  $("#ticker").innerHTML = ledStrip(S.ticker, "ledOffA") + ledStrip(S.ticker, "ledOffB"); // two copies → seamless loop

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

