"use strict";

/* ---------- Rules (no screen code here) ---------- */

const MIN_PLAYERS = 3;
const MAX_PLAYERS = 12;
const ALL_CHANCE = 5;     // % of rounds where everyone is the kallan
const DOUBLE_CHANCE = 5;  // % of rounds where the kallan gets a similar word

function randInt(n) {
  const limit = Math.floor(2 ** 32 / n) * n; // reject the tail so every result is equally likely
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % n;
}

function pickOne(list, rand) { return list[rand(list.length)]; }

function maxKallans(players) { return players <= 5 ? 1 : players <= 8 ? 2 : 3; }

function pickPlayers(count, total, rand) {
  const pool = Array.from({ length: total }, (_, i) => i);
  return Array.from({ length: count }, () => pool.splice(rand(pool.length), 1)[0]);
}

// Picks something not in `used`. When all have been used, starts over but avoids an instant repeat.
function pickFresh(list, keyOf, used, rand) {
  let fresh = list.filter(x => !used.includes(keyOf(x)));
  if (!fresh.length) {
    const last = used[used.length - 1];
    const keys = list.map(keyOf);
    used.splice(0, used.length, ...used.filter(k => !keys.includes(k)));
    fresh = list.filter(x => keyOf(x) !== last);
    if (!fresh.length) fresh = list;
  }
  const choice = pickOne(fresh, rand);
  used.push(keyOf(choice));
  return choice;
}

function pickType(roundNo, lastType, twistsOn, rand) {
  if (!twistsOn || roundNo === 1 || lastType !== "normal") return "normal";
  const roll = rand(100);
  return roll < ALL_CHANCE ? "all" : roll < ALL_CHANCE + DOUBLE_CHANCE ? "double" : "normal";
}

function makeRound({ players, kallans, cats, twists, roundNo, lastType, used, rand }) {
  let type = pickType(roundNo, lastType, twists, rand);
  const pairs = PAIRS.filter(p => cats.includes(p.cat));
  if (type === "double" && !pairs.length) type = "normal";

  let word, decoy = null;
  if (type === "double") {
    const pair = pickFresh(pairs, p => "pair:" + p.words[0].en, used, rand);
    const first = rand(2);
    word = { ...pair.words[first], cat: pair.cat };
    decoy = pair.words[1 - first];
    if (!used.includes(word.en)) used.push(word.en);
  } else {
    word = pickFresh(WORDS.filter(w => cats.includes(w.cat)), w => w.en, used, rand);
  }

  return {
    type, word, decoy,
    kallans: type === "all" ? pickPlayers(players, players, rand) : pickPlayers(kallans, players, rand),
    starter: rand(players),
  };
}

// vote is a player number, or "all". Returns points gained by each player this round.
function scoreRound(round, players, vote, guessedRight) {
  const gains = Array(players).fill(0);
  if (round.type === "all") return vote === "all" ? gains.fill(1) : gains;
  if (!round.kallans.includes(vote)) round.kallans.forEach(k => { gains[k] = 2; });
  else if (guessedRight) gains[vote] = 1;
  else gains.forEach((_, i) => { if (!round.kallans.includes(i)) gains[i] = 1; });
  return gains;
}

if (typeof module !== "undefined") {
  Object.assign(globalThis, require("./words.js"));
  module.exports = { randInt, maxKallans, pickFresh, pickType, makeRound, scoreRound };
}

/* ---------- Screens ---------- */

const SAVE_KEY = "kallakkali";
// Card colour behind each character: faces/1.svg to faces/9.svg
const FACES = ["#0051D3", "#007FFE", "#FFDA1C", "#F3003B", "#FFDA1C", "#0051D3", "#F3003B", "#007FFE", "#FFDA1C"];
const state = {
  screen: "home",
  names: ["", "", ""],
  faces: [0, 1, 2], // which character each player has
  cats: CATEGORIES_IDS(),
  kallans: 1,
  hint: true,
  twists: true,
  showCat: true,
  minutes: 3,
  used: [],
  error: "",
  // current game
  players: [], playerFaces: [], scores: [], roundNo: 0, lastType: "normal", round: null,
  turn: 0, seen: false, deadline: 0, vote: null, guessed: false, gains: [],
};
let ticker = null;

function CATEGORIES_IDS() { return typeof CATEGORIES === "undefined" ? [] : CATEGORIES.map(c => c.id); }

function save() {
  const { names, faces, cats, kallans, hint, twists, showCat, minutes, used } = state;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ names, faces, cats, kallans, hint, twists, showCat, minutes, used })); } catch { /* private mode */ }
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!s) return;
    if (Array.isArray(s.names) && s.names.length >= MIN_PLAYERS) state.names = s.names.slice(0, MAX_PLAYERS).map(String);
    state.faces = state.names.map((_, i) => Number.isInteger(s.faces?.[i]) && FACES[s.faces[i]] ? s.faces[i] : i % FACES.length);
    if (Array.isArray(s.cats)) state.cats = s.cats.filter(id => CATEGORIES_IDS().includes(id));
    if (Array.isArray(s.used)) state.used = s.used;
    state.kallans = Math.min(Math.max(Number(s.kallans) || 1, 1), maxKallans(state.names.length));
    if ([0, 2, 3, 5].includes(s.minutes)) state.minutes = s.minutes;
    state.hint = s.hint !== false;
    state.twists = s.twists !== false;
    state.showCat = s.showCat !== false;
  } catch { /* damaged save: use defaults */ }
}

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const btn = (act, label, extra = "") => `<button class="btn ${extra}" data-act="${act}">${label}</button>`;
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const topBar = left => `<div class="bar"><span>${left}</span><button class="chip" data-act="ask-quit">${icon("M6 6l12 12M18 6L6 18")}End game</button></div>`;
// Length of the longest word, so the CSS can shrink big text to fit without breaking a word.
const fit = text => `style="--len:${Math.max(...text.split(" ").map(w => w.length))}"`;
const category = id => CATEGORIES.find(c => c.id === id);
const face = (id, cls = "") => `<span class="face ${cls}" style="--card:${FACES[id]}"><img src="faces/${id + 1}.svg" alt="" decoding="sync" draggable="false"></span>`;
const person = i => `<span class="person">${face(state.playerFaces[i])}${esc(state.players[i])}</span>`;
const bigPlayer = i => `${face(state.playerFaces[i], "big")}<p class="name" ${fit(state.players[i])}>${esc(state.players[i])}</p>`;

// Logo letters: character, x, y, tilt, colour. The O of "Who's" is a character's face.
const LOGO_FACE = 6;
const LOGO = [
  ["W", 60, 92, -5, "#0051D3"], ["H", 143, 86, 3, "#F3003B"], ["\u2019", 270, 80, 6, "#0051D3"], ["S", 308, 92, 6, "#F3003B"],
  ["T", 74, 186, 4, "#F3003B"], ["H", 143, 194, -4, "#FFDA1C"], ["A", 215, 186, 3, "#0051D3"], ["T", 279, 192, -5, "#F3003B"], ["?", 329, 186, 9, "#007FFE"],
];
const STAR = "M0-15Q2-15 3.500-11L6-5L13-4Q17-3 14 0L9 5L10 12Q10 16 6 14L0 11L-6 14Q-10 16-10 12L-9 5L-14 0Q-17-3-13-4L-6-5L-3.500-11Q-2-15 0-15Z";

const HERO = `
<div class="wall">
  <div class="peek">${[[8, "#7E4327"], [2, "#F79DB2"], [9, "#E5A06C"]].map(([n, paw]) => `<span class="peeker" style="--paw:${paw}"><span class="pop"><img src="faces/${n}.svg" alt="" draggable="false"></span></span>`).join("")}</div>
</div>
<svg class="logo" viewBox="0 0 360 214" role="img" aria-label="Who's That?" text-anchor="middle">
  <g stroke="#071A45" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <g transform="translate(22 0) rotate(-8)"><path d="M-10-15H14Q22-15 22-7V3Q22 11 14 11H2L-8 20L-7 11H-10Q-18 11-18 3V-7Q-18-15-10-15Z" fill="#FFF"/><path d="M-8-2h.1M2-2h.1M12-2h.1" stroke="#F3003B" stroke-width="6"/></g>
    <path d="${STAR}" transform="translate(346 22) rotate(12)" fill="#FFDA1C"/>
  </g>
  ${LOGO.map(([ch, x, y, tilt, fill]) => `<text transform="translate(${x} ${y}) rotate(${tilt})" fill="${fill}">${ch}</text>`).join("")}
  <image href="faces/${LOGO_FACE}.svg" x="175" y="2" width="92" height="108"/>
  <g stroke="#071A45" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <g transform="translate(20 128) scale(.95)"><path d="M9 9L20 20" stroke="#071A45" stroke-width="11"/><path d="M10 10L20 20" stroke="#F3003B" stroke-width="5"/><circle r="12" fill="#FFF" stroke="#071A45" stroke-width="8"/><circle r="12" fill="#FFF" stroke="#007FFE" stroke-width="3.500"/><path d="M-6-1Q-5-6 0-6" fill="none" stroke="#007FFE" stroke-width="2.500"/></g>
    <g transform="translate(250 216) rotate(10) scale(.9)"><rect x="-11" y="-15" width="22" height="30" rx="4" fill="#F3003B"/><path d="M-4-4Q-4-8 0-8T4-4Q4-1 0 1M0 7h.1" fill="none" stroke="#FFF" stroke-width="3.500"/></g>
    <path d="${STAR}" transform="translate(108 212) rotate(-14) scale(.7)" fill="#FFDA1C" stroke-width="5"/>
  </g>
</svg>`;

const screens = {
  home: () => `
    <h1 class="home-title" aria-label="Who's That?">${HERO}</h1>
    <p class="center lead scribble">Find the imposter among you!</p>
    <div class="stack">
      ${btn("setup", "Start playing")}
      ${btn("help", "How to play", "quiet")}
    </div>`,

  setup: () => {
    const max = maxKallans(state.names.length);
    const radio = (field, value, label) => `<label class="choice"><input type="radio" name="${field}" value="${value}" ${state[field] === value ? "checked" : ""}><span>${label}</span></label>`;
    return `
    <div class="bar"><button class="chip" data-act="home">${icon("M20 12H5M11 5l-7 7 7 7")}Back</button></div>
    <h1 tabindex="-1">Who's playing?</h1>
    <p>Tap a character to change it.</p>
    <div class="players">
      ${state.names.map((n, i) => `<div class="player">
        <button class="pick" data-act="face" data-i="${i}" aria-label="Change character for player ${i + 1}">${face(state.faces[i])}</button>
        <input data-name="${i}" value="${esc(n)}" maxlength="16" placeholder="Player ${i + 1}" aria-label="Player ${i + 1} name" autocomplete="off" enterkeyhint="next">
        ${state.names.length > MIN_PLAYERS ? `<button class="remove" data-act="remove" data-i="${i}" aria-label="Remove player ${i + 1}">${icon("M6 6l12 12M18 6L6 18")}</button>` : ""}
      </div>`).join("")}
      ${state.names.length < MAX_PLAYERS ? btn("add", "Add player", "quiet") : ""}
    </div>
    <fieldset><legend>Categories</legend><div class="cats">
      ${CATEGORIES.map(c => `<label class="cat"><input type="checkbox" data-cat="${c.id}" ${state.cats.includes(c.id) ? "checked" : ""}><span>${c.en}</span></label>`).join("")}
    </div></fieldset>
    ${max > 1 ? `<fieldset><legend>How many imposters?</legend><div class="choices">
      ${Array.from({ length: max }, (_, i) => radio("kallans", i + 1, i + 1)).join("")}</div></fieldset>` : ""}
    <fieldset><legend>Discussion time (minutes)</legend><div class="choices">
      ${radio("minutes", 0, "Off")}${[2, 3, 5].map(m => radio("minutes", m, m)).join("")}</div></fieldset>
    <div>
      <label class="toggle"><span>Give the imposter a hint</span><input type="checkbox" data-flag="hint" ${state.hint ? "checked" : ""}></label>
      <label class="toggle"><span>Show the category on the card</span><input type="checkbox" data-flag="showCat" ${state.showCat ? "checked" : ""}></label>
      <label class="toggle"><span>Rare twist rounds</span><input type="checkbox" data-flag="twists" ${state.twists ? "checked" : ""}></label>
    </div>
    ${state.error ? `<p class="error" role="alert">${state.error}</p>` : ""}
    ${btn("start", "Start game")}`;
  },

  pass: () => `
    ${topBar(`Round ${state.roundNo}`)}
    <div class="center push">
      <h1 class="scribble" tabindex="-1">Pass the phone to</h1>
      ${bigPlayer(state.turn)}
    </div>
    <div class="push">${btn("ready", "I have the phone")}</div>`,

  reveal: () => {
    const { round, turn } = state;
    const isKallan = round.kallans.includes(turn);
    const cat = category(round.word.cat);
    const shown = isKallan && round.type === "double" ? round.decoy : round.word;
    const secret = isKallan && round.type !== "double"
      ? `<strong>You are the imposter!</strong>${state.hint ? `<span class="note">Hint: ${round.word.hint}</span>` : ""}`
      : `<strong ${fit(shown.en)}>${shown.en}</strong>`;
    const name = esc(state.players[turn]);
    return `
    ${topBar("Don't let anyone see")}
    <h1 class="sr-only" tabindex="-1">${name}, your secret card</h1>
    <button class="flip" id="flip" aria-label="Slide up, or hold the space bar, to see your word">
      <span class="secret" aria-live="polite">${state.showCat ? `<span class="tag">${cat.en}</span>` : ""}${secret}</span>
      <span class="lid" id="lid" style="--card:${FACES[state.playerFaces[turn]]}">
        <span class="photo"><img src="faces/${state.playerFaces[turn] + 1}.svg" alt="" draggable="false"></span>
        <span class="name" ${fit(state.players[turn])}>${name}</span>
        <span class="handle">${icon("M12 21V4M5 11l7-7 7 7")}Slide up to reveal</span>
      </span>
    </button>
    <button class="btn" data-act="seen" ${state.seen ? "" : "disabled"}>Seen it, next</button>`;
  },

  discuss: () => `
    ${topBar(`Round ${state.roundNo}`)}
    <div class="center push">
      <h1 class="scribble" tabindex="-1">First clue goes to</h1>
      ${bigPlayer(state.round.starter)}
      <p>Everyone gives a one-word clue. Then argue it out!</p>
    </div>
    ${state.minutes ? `<p class="timer center" id="timer" role="timer"></p>` : ""}
    <div class="push">${btn("vote", "Vote")}</div>`,

  vote: () => {
    const option = (value, label, cls = "") => `<label class="choice ${cls}"><input type="radio" name="suspect" value="${value}" ${state.vote === value ? "checked" : ""}><span>${label}</span></label>`;
    return `
    ${topBar(`Round ${state.roundNo}`)}
    <h1 tabindex="-1">Who is the imposter?</h1>
    <p>Agree on one suspect together.</p>
    <div class="suspects">
      ${state.players.map((_, i) => option(i, person(i))).join("")}
      ${option("all", "Everyone is the imposter!", "everyone")}
    </div>
    <div class="push"><button class="btn" data-act="lock" ${state.vote === null ? "disabled" : ""}>Lock the vote</button></div>`;
  },

  guess: () => `
    ${topBar(`Round ${state.roundNo}`)}
    <div class="center push">
      <h1 tabindex="-1">You caught the imposter!</h1>
      ${bigPlayer(state.vote)}
      <p>Last chance: say the secret word out loud.</p>
    </div>
    <div class="push stack">
      ${btn("guess-right", "Guessed it")}
      ${btn("guess-wrong", "Got it wrong", "quiet")}
    </div>`,

  result: () => {
    const { round, vote, guessed, gains, scores, players } = state;
    const all = round.type === "all";
    const caught = all ? vote === "all" : round.kallans.includes(vote);
    const headline = all
      ? (caught ? "You saw through it!" : "Everyone got fooled!")
      : !caught ? "The imposter got away!"
      : guessed ? "The imposter stole the word!"
      : "The imposter is caught!";
    const twist = all ? `<p class="twist">Twist: everyone was the imposter!</p>`
      : round.type === "double" ? `<p class="twist">Twist: double word!<small>The imposter had a different word and didn't know.</small></p>` : "";
    const order = players.map((_, i) => i).sort((a, b) => scores[b] - scores[a]);
    return `
    ${topBar(`Round ${state.roundNo}`)}
    <h1 tabindex="-1">${headline}</h1>
    ${twist}
    <dl class="board verdict">
      ${all ? "" : `<div><dt>${round.kallans.length > 1 ? "Imposters" : "Imposter"}</dt><dd>${round.kallans.map(person).join("")}</dd></div>`}
      <div><dt>Secret word</dt><dd>${round.word.en}</dd></div>
      ${round.decoy ? `<div><dt>The imposter's word</dt><dd>${round.decoy.en}</dd></div>` : ""}
    </dl>
    <section class="board"><h2>Points</h2><table class="scores"><tbody>
      ${order.map(i => `<tr><th scope="row">${person(i)}</th><td class="gain">${gains[i] ? "+" + gains[i] : ""}</td><td>${scores[i]}</td></tr>`).join("")}
    </tbody></table></section>
    <div class="push">${btn("next", "Next round")}</div>`;
  },
};

function render({ keepScroll = false } = {}) {
  clearInterval(ticker);
  document.body.dataset.screen = state.screen;
  document.getElementById("app").innerHTML = screens[state.screen]();
  if (state.screen === "reveal") wireFlip();
  if (state.screen === "discuss" && state.minutes) startTicker();
  if (!keepScroll) {
    window.scrollTo(0, 0);
    document.querySelector("#app h1[tabindex]")?.focus({ preventScroll: true });
  }
}

function go(screen) { state.screen = screen; render(); }

// Drag the card up to peek. Letting go always drops it back down.
function wireFlip() {
  const flip = document.getElementById("flip");
  const lid = document.getElementById("lid");
  let startY = null, moved = false;
  const lift = px => {
    const height = flip.clientHeight;
    const up = Math.min(Math.max(px, 0), height * .62);
    lid.style.transform = up ? `translateY(${-up}px)` : "";
    flip.classList.toggle("open", up > 0);
    if (up > height * .4) {
      state.seen = true;
      document.querySelector('[data-act="seen"]').disabled = false;
    }
  };
  const drop = () => {
    if (startY !== null && !moved) { // tapped without sliding: hop to show which way it goes
      lid.classList.remove("nudge");
      void lid.offsetWidth;
      lid.classList.add("nudge");
    }
    startY = null;
    flip.classList.remove("dragging");
    lift(0);
  };
  flip.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    startY = e.clientY;
    moved = false;
    lid.classList.remove("nudge");
    flip.classList.add("dragging");
    flip.setPointerCapture(e.pointerId);
  });
  flip.addEventListener("pointermove", e => {
    if (startY === null) return;
    if (startY - e.clientY > 6) moved = true;
    if (moved) lift(startY - e.clientY);
  });
  ["pointerup", "pointercancel", "lostpointercapture", "blur", "keyup"].forEach(t => flip.addEventListener(t, drop));
  flip.addEventListener("contextmenu", e => e.preventDefault());
  flip.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); lift(flip.clientHeight); } });
}

function startTicker() {
  const el = document.getElementById("timer");
  const tick = () => {
    const left = Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
    el.textContent = left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Time's up!";
    if (!left) {
      el.classList.add("done");
      clearInterval(ticker);
      navigator.vibrate?.([200, 100, 200]);
    }
  };
  ticker = setInterval(tick, 250);
  tick();
}

function newRound() {
  state.roundNo++;
  state.round = makeRound({
    players: state.players.length, kallans: state.kallans, cats: state.cats, twists: state.twists,
    roundNo: state.roundNo, lastType: state.lastType, used: state.used, rand: randInt,
  });
  state.lastType = state.round.type;
  Object.assign(state, { turn: 0, seen: false, vote: null, guessed: false });
  save();
  go("pass");
}

function finishRound(guessed) {
  state.guessed = guessed;
  state.gains = scoreRound(state.round, state.players.length, state.vote, guessed);
  state.scores = state.scores.map((s, i) => s + state.gains[i]);
  go("result");
}

function startGame() {
  const players = state.names.map((n, i) => n.trim() || `Player ${i + 1}`);
  state.error = !state.cats.length ? "Pick at least one category."
    : new Set(players.map(p => p.toLowerCase())).size < players.length ? "Two players have the same name. Change one."
    : "";
  if (state.error) return render({ keepScroll: true });
  Object.assign(state, { players, playerFaces: [...state.faces], scores: players.map(() => 0), roundNo: 0, lastType: "normal" });
  newRound();
}

const actions = {
  home: () => go("home"),
  setup: () => { state.error = ""; go("setup"); },
  help: () => document.getElementById("help").showModal(),
  "ask-quit": () => { const d = document.getElementById("quit"); d.returnValue = ""; d.showModal(); },
  add: () => {
    const free = FACES.findIndex((_, id) => !state.faces.includes(id));
    state.faces.push(free >= 0 ? free : state.names.length % FACES.length);
    state.names.push("");
    save();
    render({ keepScroll: true });
    document.querySelector(`[data-name="${state.names.length - 1}"]`).focus();
  },
  remove: el => {
    state.names.splice(Number(el.dataset.i), 1);
    state.faces.splice(Number(el.dataset.i), 1);
    state.kallans = Math.min(state.kallans, maxKallans(state.names.length));
    save();
    render({ keepScroll: true });
  },
  face: el => { // next character nobody else has, or simply the next one when all are taken
    const i = Number(el.dataset.i);
    const order = FACES.map((_, step) => (state.faces[i] + step + 1) % FACES.length);
    state.faces[i] = order.find(id => !state.faces.includes(id)) ?? order[0];
    save();
    render({ keepScroll: true });
    document.querySelector(`.pick[data-i="${i}"]`).focus({ preventScroll: true });
  },
  start: startGame,
  ready: () => { state.seen = false; go("reveal"); },
  seen: () => {
    if (++state.turn < state.players.length) return go("pass");
    state.deadline = Date.now() + state.minutes * 60000;
    go("discuss");
  },
  vote: () => go("vote"),
  lock: () => {
    const caught = state.round.type !== "all" && state.round.kallans.includes(state.vote);
    caught ? go("guess") : finishRound(false);
  },
  "guess-right": () => finishRound(true),
  "guess-wrong": () => finishRound(false),
  next: newRound,
};

if (typeof document !== "undefined") {
  const app = document.getElementById("app");
  app.addEventListener("click", e => {
    const el = e.target.closest("[data-act]");
    if (el && !el.disabled) actions[el.dataset.act](el);
  });
  app.addEventListener("input", e => {
    const el = e.target;
    if (el.dataset.name) state.names[el.dataset.name] = el.value;
    else if (el.dataset.cat) state.cats = CATEGORIES_IDS().filter(id => app.querySelector(`[data-cat="${id}"]`).checked);
    else if (el.dataset.flag) state[el.dataset.flag] = el.checked;
    else if (el.name === "kallans" || el.name === "minutes") state[el.name] = Number(el.value);
    else if (el.name === "suspect") {
      state.vote = el.value === "all" ? "all" : Number(el.value);
      app.querySelector('[data-act="lock"]').disabled = false;
      return;
    }
    save();
  });
  // Close dialogs from script: some embedded viewers block form submits.
  document.querySelectorAll("dialog form").forEach(f => f.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b) { e.preventDefault(); f.closest("dialog").close(b.value); }
  }));
  document.getElementById("quit").addEventListener("close", e => { if (e.target.returnValue === "quit") go("setup"); });
  load();
  render();
}
