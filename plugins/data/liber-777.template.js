/* liber-777.js — Liber 777 correspondence tables on a clickable Tree of Life.
 *
 * left:  the Tree of Life (10 sephirot + Da'ath + the 22 letter paths). Click a
 *        sephirah or a path to read its correspondence list.
 * right: every Liber 777 row for the selected key, plus a full-table view.
 *
 * Data is embedded below (generated from data/liber-777.json by
 * data/build-liber-777.py), so the page needs no extra request, no API route
 * and cannot be broken by asset serving. Source: open_777 data set (MIT) —
 * transcription of Liber 777, 1909, Aleister Crowley, public domain.
 */
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  // Node radius / label sizes are in viewBox units, so growing them grows the
  // whole diagram (circles, letters and names) together.
  const TREE_SCALE = 1.5;
  // The viewBox is padded so a diagram drawn at TREE_SCALE still fits when it
  // is stretched to its column: the drawing is bounded by the original 240x470
  // layout, and the extra room keeps circles and names off the edges.
  const VB_PAD_X = 30;
  const VB_PAD_TOP = 14;
  const VB_PAD_BOTTOM = 30;
  const R = Math.round(13 * TREE_SCALE);
  const MALCUTH_Y = 500;
  const VIEW = { width: 300, height: MALCUTH_Y + R + 14 };
  // The SVG has no fixed pixel size: CSS gives it the sidebar's full width and
  // the viewBox keeps the geometry proportional, so the tree always matches its
  // column exactly (a true 50/50 split at any size).
  const GLOBAL_DATA_KEY = "Liber777Data";
  const DATA_FILES = ["data/liber-777.js", "liber-777.js"];
  const JSON_FILES = ["data/liber-777.json", "liber-777.json"];

  // Resolved before the plugin can be injected asynchronously by the host.
  const scriptBase = (() => {
    try {
      const src = document.currentScript?.src || "";
      return src ? new URL("./", src).toString() : "";
    } catch (_error) {
      return "";
    }
  })();

/*__LIBER_777_DATA__*/


  // Standard Hermetic Golden Dawn positions (the layout the app's Kabbalah tree
  // uses) on a 240x470 viewBox.
  // Wider that the classic 240-unit layout: the letter badges need room on
  // either side of each line, otherwise neighbouring ones collide.
  const NODE_POS = {
    1: [150, 30],
    2: [250, 100],
    3: [50, 100],
    4: [250, 230],
    5: [50, 230],
    6: [150, 290],
    7: [250, 360],
    8: [50, 360],
    9: [150, 415],
    // Malkuth sits lower than the classic layout so the Tav badge on the
    // Yesod-Malkuth path has clear space instead of overlapping Yesod.
    10: [150, 505]
  };
  const DAAT_POS = [150, 160];

  // Golden Dawn path numbering: 11-32 are the 22 letter paths between the
  // sephirot. 31 is Tav (Yesod to Malkuth), as in the app's own tree.
  // Golden Dawn path numbering (11-32 are the 22 letter paths). `at` places
  // the letter badge along its line (0 = first sphere, 1 = second): the values
  // were solved so no two badges overlap and none sits on a sphere.
  const PATHS = [
    { n: 11, from: 1, to: 2, at: 0.36 },
    { n: 12, from: 1, to: 3, at: 0.36 },
    { n: 13, from: 1, to: 6, at: 0.24 },
    { n: 14, from: 2, to: 3, at: 0.2 },
    { n: 15, from: 2, to: 6, at: 0.2 },
    { n: 16, from: 2, to: 4, at: 0.56 },
    { n: 17, from: 3, to: 6, at: 0.2 },
    { n: 18, from: 3, to: 5, at: 0.56 },
    { n: 19, from: 4, to: 5, at: 0.2 },
    { n: 20, from: 4, to: 6, at: 0.58 },
    { n: 21, from: 4, to: 7, at: 0.28 },
    { n: 22, from: 5, to: 6, at: 0.38 },
    { n: 23, from: 5, to: 8, at: 0.44 },
    { n: 24, from: 6, to: 7, at: 0.36 },
    { n: 25, from: 6, to: 9, at: 0.48 },
    { n: 26, from: 6, to: 8, at: 0.36 },
    { n: 27, from: 7, to: 8, at: 0.2 },
    { n: 28, from: 7, to: 9, at: 0.62 },
    { n: 29, from: 7, to: 10, at: 0.48 },
    { n: 30, from: 8, to: 9, at: 0.38 },
    { n: 31, from: 9, to: 10, at: 0.4 },
    { n: 32, from: 8, to: 10, at: 0.38 },
  ];

  const SEPHIROT = [
    { key: "1", name: "Kether", numeral: "1", planet: "Primum Mobile" },
    { key: "2", name: "Chokmah", numeral: "2", planet: "Neptune" },
    { key: "3", name: "Binah", numeral: "3", planet: "Saturn" },
    { key: "4", name: "Chesed", numeral: "4", planet: "Jupiter" },
    { key: "5", name: "Geburah", numeral: "5", planet: "Mars" },
    { key: "6", name: "Tiphareth", numeral: "6", planet: "Sol" },
    { key: "7", name: "Netzach", numeral: "7", planet: "Venus" },
    { key: "8", name: "Hod", numeral: "8", planet: "Mercury" },
    { key: "9", name: "Yesod", numeral: "9", planet: "Luna" },
    { key: "10", name: "Malkuth", numeral: "10", planet: "Earth" }
  ];

  // Letters and signs/planets for the tree badges and the key list only; the
  // tables themselves always come from the data.
  const PATH_META = {
    11: { letter: "א", latin: "Aleph", glyph: "🜁" },
    12: { letter: "ב", latin: "Beth", glyph: "☿" },
    13: { letter: "ג", latin: "Gimel", glyph: "☾" },
    14: { letter: "ד", latin: "Daleth", glyph: "♀" },
    15: { letter: "ה", latin: "Heh", glyph: "♈" },
    16: { letter: "ו", latin: "Vav", glyph: "♉" },
    17: { letter: "ז", latin: "Zayin", glyph: "♊" },
    18: { letter: "ח", latin: "Cheth", glyph: "♋" },
    19: { letter: "ט", latin: "Teth", glyph: "♌" },
    20: { letter: "י", latin: "Yod", glyph: "♍" },
    21: { letter: "כ", latin: "Kaph", glyph: "♃" },
    22: { letter: "ל", latin: "Lamed", glyph: "♎" },
    23: { letter: "מ", latin: "Mem", glyph: "🜄" },
    24: { letter: "נ", latin: "Nun", glyph: "♏" },
    25: { letter: "ס", latin: "Samekh", glyph: "♐" },
    26: { letter: "ע", latin: "Ayin", glyph: "♑" },
    27: { letter: "פ", latin: "Pe", glyph: "♂" },
    28: { letter: "צ", latin: "Tzaddi", glyph: "♒" },
    29: { letter: "ק", latin: "Qoph", glyph: "♓" },
    30: { letter: "ר", latin: "Resh", glyph: "☉" },
    31: { letter: "ש", latin: "Shin", glyph: "🜂" },
    32: { letter: "ת", latin: "Tav", glyph: "♄" }
  };

  const VEILS = [
    { key: "000", name: "Ain", hebrew: "אין", note: "Nothing" },
    { key: "00", name: "Ain Soph", hebrew: "אין סוף", note: "No Limit" },
    { key: "0", name: "Ain Soph Aur", hebrew: "אין סוף אור", note: "Limitless Light" }
  ];

  // These columns repeat their parent in Latin letters (transliteration /
  // translation). Shown as sub-lines of the parent row, not as own rows.
  const TRANSLITERATION_RE = /(Transliterat|Translation of|English of|Meanings? of|English$|\.1$)/i;

  const $ = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  };

  const svgEl = (tag, attrs) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs || {}).forEach(([name, value]) => node.setAttribute(name, String(value)));
    return node;
  };

  function fileUrl(name) {
    const bases = [];
    if (scriptBase) bases.push(scriptBase);
    try { bases.push(new URL("./", document.baseURI).toString()); } catch (_error) {}
    for (const base of bases) {
      try { return new URL(name, base).toString(); } catch (_error) {}
    }
    return name;
  }

  function keySort(a, b) {
    const order = (key) => (key === "000" ? -2 : key === "00" ? -1 : Number(key));
    return order(a) - order(b);
  }

  function stripNumeral(title) {
    return String(title || "").replace(/^[IVXLC]+(?:\.[IVXLC]+)?\.\s*/, "");
  }

  function numeralOf(column) {
    if (column?.numeral) return column.numeral;
    const match = String(column?.key || "").match(/^([IVXLC]+(?:\.[IVXLC]+)?)\./);
    return match ? match[1] : "";
  }

  function keyLabel(_data, key) {
    if (key === "daath") return "Da'ath";
    if (key === "000") return "Ain";
    if (key === "00") return "Ain Soph";
    if (key === "0") return "Ain Soph Aur";
    const seph = SEPHIROT.find((entry) => entry.key === key);
    if (seph) return seph.name;
    const num = Number(key);
    if (PATH_META[num]) return `Path ${key} · ${PATH_META[num].latin}`;
    if (key === "33") return "Tav (Kether / Earth)";
    if (key === "34") return "Shin (Spirit)";
    return `Key ${key}`;
  }

  function keySubLabel(_data, key) {
    if (key === "daath") return "דעת · Knowledge";
    if (key === "000" || key === "00" || key === "0") {
      return VEILS.find((veil) => veil.key === key)?.note || "";
    }
    const seph = SEPHIROT.find((entry) => entry.key === key);
    if (seph) return `Sephirah ${seph.numeral}${seph.planet ? ` · ${seph.planet}` : ""}`;
    const meta = PATH_META[Number(key)];
    if (meta) return `${meta.letter} ${meta.latin} ${meta.glyph || ""}`.trim();
    if (key === "33") return "ת ♄ 🜃";
    if (key === "34") return "ש 🜂";
    return "";
  }

  function normalizeKey(raw) {
    const value = String(raw == null ? "" : raw).trim();
    if (!value) return "";
    if (value === "000" || value === "00") return value;
    const num = Number(value);
    if (Number.isFinite(num) && num >= 0 && num <= 34) return String(Math.trunc(num));
    return "";
  }

  // A real payload has ~35 keys; anything else is a wrong endpoint answer.
  function isDataset(payload) {
    if (!payload || typeof payload !== "object") return false;
    if (!payload.keys || typeof payload.keys !== "object") return false;
    if (!Array.isArray(payload.columns) || !payload.columns.length) return false;
    return Object.keys(payload.keys).length >= 20;
  }

  // ── data ───────────────────────────────────────────────────────────────────
  // The tables ship inside this file (EMBEDDED_DATA). The other sources only
  // matter if a deployment wants to override the data without editing code.
  async function loadData(helpers) {
    if (isDataset(window[GLOBAL_DATA_KEY])) return window[GLOBAL_DATA_KEY];
    for (const name of DATA_FILES) {
      const url = fileUrl(name);
      try {
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) continue;
        const text = await response.text();
        const start = text.indexOf("{");
        const end = text.lastIndexOf("}");
        if (start < 0 || end <= start) continue;
        const parsed = JSON.parse(text.slice(start, end + 1));
        if (isDataset(parsed)) return parsed;
      } catch (_error) {}
    }
    const apiBase = (() => {
      try { return String(window.TarotDataService?.getApiBaseUrl?.() || "").replace(/\/+$/, ""); } catch (_error) { return ""; }
    })();
    if (apiBase && typeof helpers.requestJson === "function") {
      for (const path of [
        `/api/v1/plugins/${encodeURIComponent(helpers.pluginName)}/data/liber-777.json`,
        `/api/v1/plugins/${encodeURIComponent(helpers.pluginName)}/files/data/liber-777.json`
      ]) {
        try {
          const payload = await helpers.requestJson("GET", path);
          const candidate = payload?.json && typeof payload.json === "object" ? payload.json : payload?.data || payload;
          if (isDataset(candidate)) return candidate;
        } catch (_error) {}
      }
    }
    for (const name of JSON_FILES) {
      try {
        const response = await fetch(fileUrl(name), { cache: "no-cache" });
        if (!response.ok) continue;
        const candidate = await response.json();
        if (isDataset(candidate)) return candidate;
      } catch (_error) {}
    }
    return null;
  }

  async function loadConfig(helpers) {
    try {
      const payload = await helpers.requestJson(
        "GET",
        `/api/v1/plugins/${encodeURIComponent(helpers.pluginName)}/config`
      );
      return payload?.config && typeof payload.config === "object" ? payload.config : {};
    } catch (_error) {
      return {};
    }
  }

  // ── rendering ──────────────────────────────────────────────────────────────

  function renderTree(state, onSelect) {
    const svg = svgEl("svg", {
      viewBox: `${-VB_PAD_X} ${-VB_PAD_TOP} ${VIEW.width + VB_PAD_X * 2} ${VIEW.height + VB_PAD_TOP + VB_PAD_BOTTOM}`,
      "preserveAspectRatio": "xMidYMid meet",
      class: "l777-tree",
      role: "group",
      "aria-label": "Tree of Life"
    });
    const linkLayer = svgEl("g", { class: "l777-tree-links" });
    const nodeLayer = svgEl("g", { class: "l777-tree-nodes" });
    svg.appendChild(linkLayer);
    svg.appendChild(nodeLayer);

  // Middle-pillar spine first: it keeps Da'ath visually between Kether and
  // Tiphareth instead of being drawn on top of the paths that pass it.
  [[1, 6], [6, 9], [9, 10]].forEach(([from, to], index) => {
    const [x1, y1] = NODE_POS[from] || [];
    const [x2, y2] = NODE_POS[to] || [];
    if (x1 == null) return;
    linkLayer.appendChild(svgEl("line", {
      x1, y1, x2, y2, class: "l777-spine", "data-spine": index
    }));
  });

  // Letter paths (no link between Kether-Tiphareth: Da'ath sits there).
  PATHS.forEach((path) => {
      const [x1, y1] = NODE_POS[path.from] || [];
      const [x2, y2] = NODE_POS[path.to] || [];
      if (x1 == null || x2 == null) return;
      const meta = PATH_META[path.n] || {};
      const active = state.key === String(path.n);

      linkLayer.appendChild(svgEl("line", {
        x1, y1, x2, y2,
        class: `l777-path${active ? " is-active" : ""}`,
        "data-path": path.n
      }));

      const hit = svgEl("line", {
        x1, y1, x2, y2,
        class: "l777-path-hit",
        "data-path": path.n,
        tabindex: "0",
        role: "button",
        "aria-label": `Path ${path.n}: ${meta.latin || ""}`
      });
      const choose = (event) => {
        event.preventDefault();
        onSelect(String(path.n));
      };
      hit.addEventListener("click", choose);
      hit.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") choose(event);
      });
      linkLayer.appendChild(hit);

      // `at` moves a badge along its line (0 = start, 1 = end) so neighbouring
      // letters do not pile up at the midpoint.
      const t = Number.isFinite(path.at) ? path.at : 0.5;
      const badge = svgEl("g", {
        class: `l777-path-badge${active ? " is-active" : ""}`,
        transform: `translate(${(x1 + (x2 - x1) * t).toFixed(1)} ${(y1 + (y2 - y1) * t).toFixed(1)})`,
        "data-path": path.n
      });
      const bw = Math.round(11 * TREE_SCALE);
      const bh = Math.round(9 * TREE_SCALE);
      badge.appendChild(svgEl("rect", { x: -bw, y: -bh, width: bw * 2, height: bh * 2, rx: 4, class: "l777-badge-box" }));
      const letter = svgEl("text", { x: 0, y: Math.round(4 * TREE_SCALE), class: "l777-badge-text", "text-anchor": "middle" });
      letter.textContent = meta.letter || String(path.n);
      badge.appendChild(letter);
      badge.addEventListener("click", () => onSelect(String(path.n)));
      linkLayer.appendChild(badge);
    });

    SEPHIROT.forEach((seph) => {
      const [x, y] = NODE_POS[Number(seph.key)] || [];
      if (x == null) return;
      const active = state.key === seph.key;
      nodeLayer.appendChild(svgEl("circle", {
        cx: x, cy: y, r: R,
        class: `l777-node${active ? " is-active" : ""}`,
        "data-key": seph.key, tabindex: "0", role: "button",
        "aria-label": `${seph.name}, sephirah ${seph.numeral}`,
        // With the printed names gone, the native tooltip identifies a sphere.
        "data-name": seph.name
      }));
      const label = svgEl("text", { x, y, class: "l777-node-text", "text-anchor": "middle", "dominant-baseline": "central" });
      label.textContent = seph.numeral;
      nodeLayer.appendChild(label);
    });

    // Da'ath: the invisible sephirah, drawn dashed and not a 777 column.
    const [dx, dy] = DAAT_POS;
    const daat = svgEl("circle", {
      cx: dx, cy: dy, r: R - 2,
      class: `l777-node l777-node-daath${state.key === "daath" ? " is-active" : ""}`,
      tabindex: "0", role: "button", "aria-label": "Da'ath (no table of its own)"
    });
    daat.addEventListener("click", () => onSelect("daath"));
    daat.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") onSelect("daath");
    });
    nodeLayer.appendChild(daat);
    const daatMark = svgEl("text", { x: dx, y: dy, class: "l777-node-text", "text-anchor": "middle", "dominant-baseline": "central" });
    daatMark.textContent = "·";
    nodeLayer.appendChild(daatMark);

    svg.querySelectorAll(".l777-node[data-key]").forEach((node) => {
      const choose = (event) => {
        event.preventDefault();
        onSelect(String(node.getAttribute("data-key")));
      };
      node.addEventListener("click", choose);
      node.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") choose(event);
      });
    });
    return svg;
  }

  function keyList(state, data, onSelect) {
    const list = $("div", "l777-keylist");
    const group = (label, keys) => {
      if (!keys.length) return;
      list.appendChild($("p", "l777-keylist-heading", label));
      keys.forEach((key) => {
        const button = $("button", `l777-keylist-item${state.key === key ? " is-active" : ""}`);
        button.type = "button";
        button.dataset.key = key;
        button.appendChild($("span", "l777-keylist-name", keyLabel(data, key)));
        const sub = keySubLabel(data, key);
        if (sub) button.appendChild($("span", "l777-keylist-sub", sub));
        button.addEventListener("click", () => onSelect(key));
        list.appendChild(button);
      });
    };
    group("Veils of Negative Existence", VEILS.map((veil) => veil.key));
    group("Sephirot", SEPHIROT.map((seph) => seph.key));
    group("Paths", PATHS.map((path) => String(path.n)));
    group("Columns XXXIII–XXXIV", ["33", "34"].filter((key) => data?.keys?.[key]));
    return list;
  }

  function treeOrder() {
    return [
      ...VEILS.map((veil) => veil.key),
      ...SEPHIROT.map((seph) => seph.key),
      ...PATHS.map((path) => String(path.n))
    ];
  }

  function renderHeader(state, data, onStep) {
    const ordered = treeOrder();
    const index = ordered.indexOf(state.key);
    const header = $("header", "l777-header");

    const meta = $("div", "l777-header-meta");
    meta.appendChild($("p", "l777-brand", "777"));
    meta.appendChild($("p", "l777-kicker", state.key === "daath" ? "Hidden Sephirah" : `777 for key ${state.key}`));
    meta.appendChild($("h2", "l777-title", keyLabel(data, state.key)));
    const sub = keySubLabel(data, state.key);
    if (sub) meta.appendChild($("p", "l777-sub", sub));
    header.appendChild(meta);

    if (index >= 0) {
      const nav = $("div", "l777-nav");
      const prev = $("button", "l777-nav-btn", "◂");
      prev.type = "button";
      prev.title = "Previous key";
      prev.addEventListener("click", () => onStep(-1));
      const next = $("button", "l777-nav-btn", "▸");
      next.type = "button";
      next.title = "Next key";
      next.addEventListener("click", () => onStep(1));
      nav.appendChild(prev);
      nav.appendChild(next);
      header.appendChild(nav);
    }
    return header;
  }

  function buildRows(values) {
    const keys = Object.keys(values);
    // Column titles that transliterate/translate the column before them are
    // folded in as companions. Only within the same numeral block: the parent
    // is the nearest earlier, non-transliteration column with that numeral.
    const companionOf = new Map();
    keys.forEach((title, index) => {
      if (!TRANSLITERATION_RE.test(title)) return;
      const numeral = numeralOf({ key: title }) || "";
      for (let back = index - 1; back >= 0; back -= 1) {
        const candidate = keys[back];
        if ((numeralOf({ key: candidate }) || "") !== numeral) break;
        if (TRANSLITERATION_RE.test(candidate)) continue;
        companionOf.set(title, candidate);
        break;
      }
    });

    const rows = [];
    keys.forEach((title) => {
      const parent = companionOf.get(title);
      const row = parent ? rows.find((entry) => entry.title === parent) : null;
      // Fold only when the parent is plain non-Latin script (Hebrew etc.). A
      // parent that is already Latin ("Kether") plus a Latin translation
      // ("Crown") are different facts, so the translation keeps its own row.
      const parentIsForeignScript = parent ? !/[A-Za-z]/.test(String(values[parent] || "")) : false;
      if (row && parentIsForeignScript) {
        row.companions.push({ title, value: String(values[title] || "") });
        return;
      }
      rows.push({ title, value: String(values[title] || ""), companions: [] });
    });
    return rows;
  }

  function renderTable(state, data) {
    const values = data?.keys?.[state.key];
    const wrap = $("div", "l777-tables");
    if (!values || !Object.keys(values).length) {
      wrap.appendChild($("p", "l777-empty", state.key === "daath"
        ? "Da'ath is the invisible sephirah; 777 assigns it no column. Kether (1) and the supernal triad carry the nearest correspondences."
        : "No correspondences recorded for this key."));
      return wrap;
    }

    const rows = buildRows(values);
    const columnsByKey = new Map((data.columns || []).map((column) => [column.key, column]));
    const filter = String(state.query || "").trim().toLowerCase();
    const visible = filter
      ? rows.filter((row) => [row.title, row.value, ...row.companions.map((entry) => `${entry.title} ${entry.value}`)]
        .join(" ")
        .toLowerCase()
        .indexOf(filter) >= 0)
      : rows;

    if (!visible.length) {
      wrap.appendChild($("p", "l777-empty", `No row in ${keyLabel(data, state.key)} matches “${state.query}”.`));
      return wrap;
    }
    if (filter) wrap.appendChild($("p", "l777-count", `${visible.length} of ${rows.length} rows match`));

    visible.forEach((entry) => {
      const column = columnsByKey.get(entry.title) || {};
      const row = $("div", "l777-row");
      const head = $("div", "l777-row-head");
      const numeral = numeralOf(column) || numeralOf({ key: entry.title });
      if (numeral) head.appendChild($("span", "l777-numeral", numeral));
      head.appendChild($("span", "l777-row-title", stripNumeral(entry.title)));

      const body = $("div", "l777-row-body");
      const value = $("div", "l777-value");
      entry.value.split("\n").forEach((line) => {
        if (line.trim()) value.appendChild($("p", "l777-value-line", line));
      });
      entry.companions.forEach((companion) => {
        const line = $("p", "l777-value-sub");
        line.appendChild($("span", "l777-value-sub-label", stripNumeral(companion.title)));
        line.appendChild($("span", "l777-value-sub-text", companion.value));
        value.appendChild(line);
      });
      body.appendChild(value);
      row.appendChild(head);
      row.appendChild(body);
      wrap.appendChild(row);
    });
    return wrap;
  }

  function renderAllTable(state, data) {
    const wrap = $("div", "l777-matrix-wrap");
    const keys = Object.keys(data.keys || {}).sort(keySort);
    const table = $("table", "l777-matrix");
    const head = $("thead");
    const headRow = $("tr");
    headRow.appendChild($("th", "l777-matrix-corner", "Column"));
    keys.forEach((key) => {
      const th = $("th", "", keyLabel(data, key));
      th.dataset.key = key;
      headRow.appendChild(th);
    });
    head.appendChild(headRow);
    table.appendChild(head);

    const body = $("tbody");
    (data.columns || []).forEach((column) => {
      const tr = $("tr");
      tr.appendChild($("th", "", column.key));
      keys.forEach((key) => {
        const cell = $("td", "", data.keys[key]?.[column.key] || "");
        tr.appendChild(cell);
      });
      body.appendChild(tr);
    });
    table.appendChild(body);

    const query = String(state.query || "").trim().toLowerCase();
    if (query) {
      const mark = (node) => {
        const text = node.textContent || "";
        const at = text.toLowerCase().indexOf(query);
        if (at < 0) return;
        node.textContent = "";
        node.appendChild(document.createTextNode(text.slice(0, at)));
        node.appendChild($("mark", "l777-mark", text.slice(at, at + query.length)));
        node.appendChild(document.createTextNode(text.slice(at + query.length)));
      };
      table.querySelectorAll("td").forEach(mark);
    }
    wrap.appendChild(table);
    return wrap;
  }

  function searchResults(state, data) {
    const query = String(state.query || "").trim().toLowerCase();
    if (!query) return null;
    const hits = [];
    Object.keys(data.keys || {}).sort(keySort).forEach((key) => {
      const values = data.keys[key] || {};
      const matches = Object.keys(values).filter((title) => `${title} ${values[title]}`.toLowerCase().indexOf(query) >= 0);
      if (matches.length) hits.push({ key, matches });
    });
    if (!hits.length) return null;

    const results = $("div", "l777-results");
    results.appendChild($("p", "l777-results-title", `${hits.length} keys contain “${state.query}”`));
    hits.forEach((hit) => {
      const button = $("button", "l777-result");
      button.type = "button";
      button.appendChild($("span", "l777-result-name", keyLabel(data, hit.key)));
      button.appendChild($("span", "l777-result-count", `${hit.matches.length} rows`));
      const preview = hit.matches.slice(0, 3)
        .map((title) => `${stripNumeral(title)}: ${String(data.keys[hit.key][title]).split("\n")[0]}`)
        .join(" · ");
      button.appendChild($("span", "l777-result-preview", preview));
      button.addEventListener("click", () => state.select(hit.key));
      results.appendChild(button);
    });
    return results;
  }

  function render(root, state, data) {
    root.innerHTML = "";
    // The frame carries the container query; the shell lays out inside it.
    const frame = $("div", "l777-frame");
    const shell = $("div", "l777-shell");

    const side = $("aside", "l777-side");
    side.appendChild(renderTree(state, (key) => state.select(key)));
    side.appendChild(keyList(state, data, (key) => state.select(key)));

    const main = $("section", "l777-main");
    main.appendChild(renderHeader(state, data, (delta) => state.step(delta)));

    // Build the tools and tables once per paint. The search box lives in the
    // left column so typing does not sit under the scroll position of the
    // table it filters.
    side.insertBefore(renderTools(state), side.querySelector(".l777-keylist"));

    const found = searchResults(state, data);
    if (found) main.appendChild(found);
    main.appendChild(state.showAll ? renderAllTable(state, data) : renderTable(state, data));

    shell.appendChild(side);
    shell.appendChild(main);
    frame.appendChild(shell);
    root.appendChild(frame);
  }

  function renderTools(state) {
    const tools = $("div", "l777-tools");
    const search = $("input", "l777-search");
    search.type = "search";
    search.placeholder = "Search every table…";
    search.value = state.query || "";
    search.setAttribute("aria-label", "Search all 777 tables");
    search.addEventListener("input", () => {
      state.query = search.value;
      state.paint({ keepFocus: true });
    });
    tools.appendChild(search);
    const allToggle = $("button", `l777-toggle${state.showAll ? " is-active" : ""}`, "Full table");
    allToggle.type = "button";
    allToggle.setAttribute("aria-pressed", state.showAll ? "true" : "false");
    allToggle.addEventListener("click", () => {
      state.showAll = !state.showAll;
      state.paint();
    });
    tools.appendChild(allToggle);
    return tools;
  }

  // ── mount ──────────────────────────────────────────────────────────────────

  function mount(root, helpers) {
    let data = null;
    let disposed = false;

    // Fill the area the host gives this page. Only the page's own box is
    // touched: rewriting the host's layout element moved the whole column and
    // drew the page underneath the skin's sidebar.
    try {
      root.dataset.liber777Wide = "1";
      root.style.setProperty("width", "100%", "important");
      root.style.setProperty("max-width", "100%", "important");
      root.style.setProperty("margin", "0", "important");
      root.style.setProperty("box-sizing", "border-box", "important");
    } catch (_error) {}

    const state = {
      key: "",
      query: "",
      showAll: false,
      select(key) {
        const next = String(key || "").trim() === "daath" ? "daath" : normalizeKey(key);
        if (!next || next === this.key) return;
        this.key = next;
        this.query = "";
        try { window.localStorage.setItem("kabbak-liber-777-key", next); } catch (_error) {}
        this.paint();
        document.dispatchEvent(new CustomEvent("liber-777:key", {
          detail: { key: next, pluginName: helpers?.pluginName || "liber-777" }
        }));
      },
      step(delta) {
        const ordered = treeOrder();
        const index = ordered.indexOf(this.key);
        if (index < 0) return;
        this.select(ordered[(index + delta + ordered.length) % ordered.length]);
      },
      paint(options = {}) {
        if (disposed || !data) return;
        render(root, state, data);
        const input = options.keepFocus ? root.querySelector(".l777-search") : null;
        if (input) {
          input.focus();
          const end = input.value.length;
          try { input.setSelectionRange(end, end); } catch (_error) {}
        }
      }
    };

    function paintNow(payload) {
      if (!isDataset(payload)) return false;
      data = payload;
      const keys = Object.keys(data.keys || {}).sort(keySort);
      let remembered = "";
      try { remembered = window.localStorage.getItem("kabbak-liber-777-key") || ""; } catch (_error) {}
      const fromHash = normalizeKey(new URLSearchParams(window.location.hash.replace(/^#/, "")).get("key"));
      state.key = state.key || fromHash || normalizeKey(remembered) || keys[0] || "0";
      state.paint();
      return true;
    }

    async function boot() {
      // The tables ship inside this file; show them at once. The config only
      // refines the opening key, so it is awaited after the first paint (and a
      // slow or failed config can never leave the page blank).
      const inline = window[GLOBAL_DATA_KEY];
      if (isDataset(inline)) paintNow(inline);
      let config = {};
      try {
        config = await loadConfig(helpers);
      } catch (_error) {
        config = {};
      }
      const loaded = await loadData(helpers);
      if (disposed) return;
      if (!loaded) {
        root.innerHTML = "";
        const shell = $("div", "l777-shell l777-shell-error");
        shell.appendChild($("h1", "l777-brand", "777"));
        shell.appendChild($("p", "l777-empty",
          "The bundled Liber 777 tables are missing from this copy of the plugin. Reinstall it from the DLC Shop."));
        root.appendChild(shell);
        return;
      }
      data = loaded;
      const keys = Object.keys(data.keys || {}).sort(keySort);
      let remembered = "";
      try { remembered = window.localStorage.getItem("kabbak-liber-777-key") || ""; } catch (_error) {}
      const fromHash = normalizeKey(new URLSearchParams(window.location.hash.replace(/^#/, "")).get("key"));
      const preferred = state.key || fromHash || normalizeKey(config.defaultKey) || normalizeKey(remembered);
      state.key = preferred || keys[0] || "0";
      state.paint();
    }

    const onRoute = (event) => {
      const detail = event?.detail || {};
      const next = normalizeKey(detail.key ?? detail.path);
      if (next) state.select(next);
    };
    document.addEventListener("navigate:liber-777", onRoute);
    document.addEventListener("nav:liber-777", onRoute);

    void boot();
    return () => {
      disposed = true;
      document.removeEventListener("navigate:liber-777", onRoute);
      document.removeEventListener("nav:liber-777", onRoute);
      try { window.localStorage.setItem("kabbak-liber-777-key", state.key || ""); } catch (_error) {}
      root.innerHTML = "";
    };
  }

  const host = window.TaroTimePluginHost;
  if (!host || typeof host.register !== "function") {
    console.warn("[liber-777] TaroTimePluginHost is not available.");
    return;
  }

  host.register({
    id: "liber-777",
    name: "Liber 777",
    version: "1.11.0",
    section: { id: "liber-777", label: "777" },
    mount
  });
})();
