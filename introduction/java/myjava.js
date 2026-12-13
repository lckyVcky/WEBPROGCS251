/* =====================================================
   myjava.js  —  all the JavaScript for the site
   1. Photo carousel + dark mode
   2. Music (artists, popup, player)      <- edit ARTISTS
   3. Watchlist gallery (Vue 3: anime/manga/...) <- edit MEDIA
   4. Banner, letters, cursor glow        <- edit BANNER / NOTES / RECEIVED
   ===================================================== */

/* ============ 1. CAROUSEL + THEME ============ */
const slides = [...document.querySelectorAll(".slide")];
const dots = document.getElementById("dots");
const count = document.getElementById("count");
const pad = n => String(n).padStart(2, "0");
let cur = 0;
slides.forEach(() => dots.appendChild(document.createElement("i")));
function render() {
  slides.forEach((s, i) => {
    const o = i - cur;
    s.style.setProperty("--o", Math.max(-2, Math.min(2, o)));
    s.style.setProperty("--abs", Math.min(Math.abs(o), 2));
    s.toggleAttribute("data-far", Math.abs(o) > 2);
    s.tabIndex = o === 0 ? 0 : -1;
  });
  [...dots.children].forEach((d, i) => d.classList.toggle("on", i === cur));
  count.textContent = pad(cur + 1) + " / " + pad(slides.length);
}
const go = n => { cur = Math.max(0, Math.min(slides.length - 1, n)); render(); };
document.getElementById("next").onclick = () => go(cur + 1);
document.getElementById("prev").onclick = () => go(cur - 1);
slides.forEach((s, i) => s.addEventListener("click", () => go(i)));
document.addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  if (e.key === "ArrowRight") go(cur + 1);
  if (e.key === "ArrowLeft") go(cur - 1);
});
const stage = document.getElementById("stage");
let x0 = null;
stage.addEventListener("pointerdown", e => x0 = e.clientX);
stage.addEventListener("pointerup", e => {
  if (x0 !== null && Math.abs(e.clientX - x0) > 50) go(cur + (e.clientX < x0 ? 1 : -1));
  x0 = null;
});
let wheelLock = false;
stage.addEventListener("wheel", e => {
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && !wheelLock) {
    wheelLock = true; go(cur + (e.deltaX > 0 ? 1 : -1)); setTimeout(() => wheelLock = false, 500);
  }
}, { passive: true });
render();

/* ---- Theme toggle ---- */
const root = document.documentElement, tb = document.getElementById("themeBtn");
tb.onclick = () => {
  const dark = root.dataset.theme !== "dark";
  root.dataset.theme = dark ? "dark" : "light";
  tb.textContent = dark ? "Light mode" : "Dark mode";
};


/* ============ 2. MUSIC ============ */
/* ===== MUSIC: artist grid + popup + bottom player (YouTube) ===== */
(() => {
/* ---------- EDIT YOUR STUFF HERE ---------- */
const CLIP_SECONDS = 100;   // how long each song plays. 0 = full song
// One song per line:   Song title | YouTube link (or just the ID) | start second (optional)
// A song with no link yet shows greyed out in the popup. Add "| link" to make it playable.
// Lines starting with // are ignored. To add an artist, copy one { ... } block.
const ARTISTS = [
  { name: "aespa", photo: "aespa.jpeg", songs: `
    kiss n tell | https://www.youtube.com/watch?v=inxzQt78lOk
    drama | https://www.youtube.com/watch?v=D8VEhcPeSlc
    whiplash | https://www.youtube.com/watch?v=jWQx2f-CErU
    lemonade | https://www.youtube.com/watch?v=83C3TZ4Zm_o
    armageddon | https://www.youtube.com/watch?v=nFYwcndNuOY
  `},
  { name: "Ariana Grande", photo: "ariana.jpeg", songs: `
    positions | https://www.youtube.com/watch?v=lzlg0e7MvYI
    7 rings | https://youtu.be/QYh6mYIJG2Y?si=c7sHblVosy26H1O4
    hate that I made you love me | https://youtu.be/v1t4MTqdfyI?si=niyAb-lSUiGvhiWf
    supernatural | https://youtu.be/hKwizc5nsWY?si=dGsop0XgIb0O_-nd
    love me harder | https://www.youtube.com/watch?v=uvXtC13GlxQ
    the boy is mine | https://youtu.be/KwRxeZ9Ro24?si=_gsLdTecrumcwWv0
    we can’t be friends | https://youtu.be/KNtJGQkC-WI?si=7MA7edYD-G0jX0UW
  `},
  { name: "Adela", photo: "adelaprima.jpeg", songs: `
    Ain’t in LA | https://www.youtube.com/watch?v=0ijm2Xui5N8
    Nicole Kidman | https://www.youtube.com/watch?v=3sB4Iv_tM7U
  `},
  { name: "IVE", photo: "iverevive.jpeg", songs: `
    Looks Can Kill | vL4y-ZuKzZs
    LOVE DIVE | Y8JFxS1HlDo
    BLACKHOLE | 1Lmy7qwmSMc
    BANG BANG | 9qkpcLK422o
    ATTITUDE | 07EzMbVH3QE
    REBEL HEART | https://www.youtube.com/watch?v=pY7Kzkpbll0
    HEYA | https://www.youtube.com/watch?v=F2Ib564MBFo
  `},
  { name: "NIKI", photo: "nikinicole.jpeg", songs: `
    back burner | https://www.youtube.com/watch?v=BIAlNtIhajM
    Anaheim | https://youtu.be/XAJyKHFe0ME?si=68T7Wl8P_pc0LuuX
    autumn | https://www.youtube.com/watch?v=VYlxWJMNySw
    milk teeth | https://youtu.be/cirZ3Xlplio?si=M2-01lJpvcyG3LsV
    the apartment we won’t share | https://youtu.be/GNQphbGu5xM?si=tyjLVfs8aMyJBQw0
    la la lost you | https://www.youtube.com/watch?v=gzwISf_1T4A
  `},
  { name: "RAPROJECTSIX", photo: "raprojectsix.jpeg", songs: `
    eyes can’t lie | https://youtu.be/XjqRx5COSTA?si=olqgtGGiqx-XrSSg
    baby 123 | https://youtu.be/Os4WFOsJE_I?si=rROBm2Pub5luShri
    alabang | https://youtu.be/c1gtzwJydhM?si=GQLt3H-fHTM3tuOr
  `},
];
/* ------------------------------------------ */

/* (no need to edit below: turns the lines above into songs) */
const ytId = v => (v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/) || [, v])[1];
ARTISTS.forEach(a => {
  a.pending = [];   // songs that don't have a link yet
  a.songs = a.songs.split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("//")).map(l => {
    const [title, link = "", start] = l.split("|").map(x => x.trim());
    return { title, id: ytId(link), start: +start || 0 };
  }).filter(sg => {
    if (/^[\w-]{11}$/.test(sg.id)) return true;
    a.pending.push(sg.title);
    return false;
  });
});

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const fmt = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
const thumb = id => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

/* ----- build the grid ----- */
const grid = document.getElementById("artists");
ARTISTS.forEach((a, i) => {
  const b = el("button", "artist");
  b.type = "button";
  b.innerHTML = '<span class="aph"></span><b></b><small></small>';
  b.querySelector(".aph").style.backgroundImage = `url("${a.photo}")`;
  b.querySelector("b").textContent = a.name;
  b.querySelector("small").textContent = (a.songs.length + a.pending.length) + " song" + (a.songs.length + a.pending.length === 1 ? "" : "s");
  b.onclick = () => openArtist(i);
  grid.appendChild(b);
});

/* ----- build popup + player ----- */
document.body.insertAdjacentHTML("beforeend", `
<div class="mz-overlay" id="mzOverlay" hidden>
  <div class="mz-box" role="dialog" aria-modal="true" aria-labelledby="mzName">
    <button class="mz-close" id="mzClose" type="button" aria-label="Close">✕</button>
    <div class="mz-side">
      <div class="mz-cover" id="mzCover"></div>
      <h3 id="mzName"></h3>
      <p id="mzMeta"></p>
      <button class="mz-playall" id="mzPlayAll" type="button" aria-label="Play all">▶</button>
    </div>
    <ol class="mz-list" id="mzList"></ol>
  </div>
</div>
<div id="ytHost"></div>
<aside class="bar-player" id="barPlayer" aria-label="Music player" hidden>
  <img id="bpArt" alt="">
  <div class="bp-info"><b id="bpTitle">—</b><span id="bpArtist"></span></div>
  <div class="bp-ctrl">
    <button id="bpPrev" type="button" aria-label="Previous song">⏮</button>
    <button class="bp-play" id="bpPlay" type="button" aria-label="Play or pause">▶</button>
    <button id="bpNext" type="button" aria-label="Next song">⏭</button>
  </div>
  <div class="bp-seek"><span id="bpCur">0:00</span><div class="bp-bar" id="bpBar"><i id="bpProg"></i></div><span id="bpDur">0:00</span></div>
  <label class="bp-vol">🔊 <input type="range" id="bpVol" min="0" max="100" value="50" aria-label="Volume"></label>
  <button class="bp-x" id="bpClose" type="button" aria-label="Close player">✕</button>
</aside>`);
const $ = id => document.getElementById(id);

/* ----- popup ----- */
let shown = 0;
function openArtist(i) {
  shown = i;
  const a = ARTISTS[i];
  $("mzCover").style.backgroundImage = `url("${a.photo}")`;
  $("mzName").textContent = a.name;
  $("mzMeta").textContent = (a.songs.length + a.pending.length) + " songs I like";
  const list = $("mzList");
  list.innerHTML = "";
  a.songs.forEach((s, n) => {
    const li = el("li");
    const b = el("button", "mz-row");
    b.type = "button";
    b.innerHTML = '<img alt=""><span><b></b><small></small></span>';
    b.querySelector("img").src = thumb(s.id);
    b.querySelector("b").textContent = s.title;
    b.querySelector("small").textContent = a.name;
    b.onclick = () => playList(i, n);
    li.appendChild(b);
    list.appendChild(li);
  });
  a.pending.forEach(t => {
    const li = el("li", "mz-todo", t + "  (no link yet)");
    list.appendChild(li);
  });
  markRows();
  $("mzOverlay").hidden = false;
  document.body.style.overflow = "hidden";
  $("mzClose").focus();
}
function closeArtist() { $("mzOverlay").hidden = true; document.body.style.overflow = ""; }
$("mzClose").onclick = closeArtist;
$("mzOverlay").addEventListener("click", e => { if (e.target.id === "mzOverlay") closeArtist(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeArtist(); });
$("mzPlayAll").onclick = () => { if (ARTISTS[shown].songs.length) playList(shown, 0); };

/* ----- YouTube player ----- */
let yt, ready = false, pending = null, queue = [], qi = 0, qArtist = -1, timer;
const tag = document.createElement("script");
tag.src = "https://www.youtube.com/iframe_api";
document.head.appendChild(tag);
window.onYouTubeIframeAPIReady = () => {
  yt = new YT.Player("ytHost", {
    height: "200", width: "200",
    playerVars: { playsinline: 1, controls: 0, disablekb: 1 },
    events: {
      onReady: () => { ready = true; yt.setVolume(+$("bpVol").value); if (pending) { playList(...pending); pending = null; } },
      onStateChange: e => {
        const S = YT.PlayerState;
        if (e.data === S.PLAYING) { $("bpPlay").textContent = "❚❚"; clearInterval(timer); timer = setInterval(tick, 250); }
        if (e.data === S.PAUSED)  { $("bpPlay").textContent = "▶"; }
        if (e.data === S.ENDED)   { next(); }
      },
      onError: () => next(),   // skip songs that can't be embedded
    },
  });
};

function playList(artistIdx, songIdx) {
  if (!ready) { pending = [artistIdx, songIdx]; return; }
  qArtist = artistIdx; queue = ARTISTS[artistIdx].songs; qi = songIdx;
  load();
}
function load() {
  const s = queue[qi], a = ARTISTS[qArtist];
  $("barPlayer").hidden = false;
  document.body.classList.add("has-player");
  $("bpArt").src = thumb(s.id);
  $("bpTitle").textContent = s.title;
  $("bpArtist").textContent = a.name;
  $("bpProg").style.width = "0%";
  $("bpCur").textContent = "0:00";
  $("bpDur").textContent = "0:00";
  yt.loadVideoById({ videoId: s.id, startSeconds: s.start || 0 });
  markRows();
}
function next() { qi = (qi + 1) % queue.length; load(); }
function prev() { qi = (qi - 1 + queue.length) % queue.length; load(); }
function span() {
  const s = queue[qi], full = yt.getDuration() - (s.start || 0);
  return CLIP_SECONDS ? Math.min(CLIP_SECONDS, full || CLIP_SECONDS) : full;
}
function tick() {
  if (!queue.length) return;
  const pos = yt.getCurrentTime() - (queue[qi].start || 0), len = span();
  if (!(len > 0)) return;
  $("bpProg").style.width = Math.min(100, pos / len * 100) + "%";
  $("bpCur").textContent = fmt(Math.max(0, pos));
  $("bpDur").textContent = fmt(len);
  if (CLIP_SECONDS && pos >= CLIP_SECONDS) next();
}
function markRows() {
  document.querySelectorAll(".mz-row").forEach((r, n) =>
    r.classList.toggle("on", qArtist === shown && n === qi && !$("barPlayer").hidden));
}

$("bpPlay").onclick = () => yt && (yt.getPlayerState() === 1 ? yt.pauseVideo() : yt.playVideo());
$("bpNext").onclick = () => queue.length && next();
$("bpPrev").onclick = () => queue.length && prev();
$("bpVol").oninput = e => yt && yt.setVolume(+e.target.value);
$("bpBar").onclick = e => {
  if (!queue.length) return;
  yt.seekTo((queue[qi].start || 0) + e.offsetX / $("bpBar").clientWidth * span(), true);
};
$("bpClose").onclick = () => {
  yt.stopVideo(); clearInterval(timer);
  $("barPlayer").hidden = true; document.body.classList.remove("has-player"); markRows();
};
})();

/* ============ 3. WATCHLIST GALLERY (Vue 3) ============ */
(() => {
/* ---------- EDIT YOUR STUFF HERE ---------- */
// One item per line:   type | title | status | image file | fav (optional)
//   type   = anime, manga, movie, or book
//   status = watching, completed, on-hold, dropped, plan to watch   (anime / movies)
//            still reading, finished, on-hold, dropped, plan to read (manga / books)
//   add the word  fav  at the end to put it under "favourites"
// Lines starting with // are ignored.
const MEDIA = `
  // anime: status is blank for now, fill the 3rd part in
  anime | Yumeiro Patissiere | finished | yumeiropatissiere.jpeg
  anime | Black Butler | watching | blackbutler.jpeg
  anime | Bungo Stray Dogs | finished | bsd.jpeg
  anime | The Case Study of Vanitas | finished | vanitas.jpeg
  anime | Pandora Hearts | finished | pandora.jpeg
  anime | The Lord of Mysteries | watching | lotm.jpeg
  anime | Moriarty the Patriot | finished | moriarty.jpeg
  anime | The Promised Neverland | finished | promiseneverland.jpeg
  anime | Violet Evergarden | finished | violet.jpeg
  anime | Castlevania | watching | castlevania.jpeg
  anime | Link Click | finished | linkclick.jpeg

  // manga
  manga | Haikyuu | still reading | haikyuu.jpeg
  manga | Nana | still reading | nana.jpeg
  manga | The Witch and the Beast | still reading | witchandbeast.jpeg
  manga | The summer Hikaru Died | finished | hikaru.jpeg
  manga | Jujutsu Kaisen | still reading | jjk.jpeg
  manga | My Happy Marriage | finished | happymariage.jpeg
  manga | Kaguya sama Love is War | finished | kaguya.jpeg
  manga | Fruits Basket | finished | fruitsbasket.jpeg
`;
/* ------------------------------------------ */

const TYPE_LABEL = { anime: "anime", manga: "manga", movie: "movies", book: "books" };
const STATUS_ORDER = ["watching", "still reading", "completed", "finished", "on-hold", "dropped", "plan to watch", "plan to read"];

// turn the lines above into a list of items
const items = MEDIA.split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("//")).map(l => {
  const [type, title, status, img, fav] = l.split("|").map(x => x.trim());
  return { type: type.toLowerCase(), title, status: (status || "").toLowerCase(), img, fav: /fav/i.test(fav || "") };
});

if (!document.getElementById("mediaApp") || !window.Vue) return;   // Vue didn't load
const { createApp, ref, computed } = Vue;

createApp({
  setup() {
    const type = ref("all");      // which type tab is picked
    const status = ref("all");    // which status tab is picked
    const query = ref("");        // what's typed in the search box

    // tabs build themselves from whatever is in MEDIA
    const types = computed(() => ["all", ...Object.keys(TYPE_LABEL).filter(t => items.some(i => i.type === t))]);
    const statuses = computed(() => [
      "all",
      ...STATUS_ORDER.filter(s => items.some(i => i.status === s)),
      ...(items.some(i => i.fav) ? ["favourites"] : []),
    ]);

    // the list that is actually shown: updates by itself when a tab or the search changes
    const shown = computed(() => items.filter(i =>
      (type.value === "all" || i.type === type.value) &&
      (status.value === "all" || (status.value === "favourites" ? i.fav : i.status === status.value)) &&
      i.title.toLowerCase().includes(query.value.trim().toLowerCase())
    ));

    const label = t => TYPE_LABEL[t] || t;
    return { items, type, status, query, types, statuses, shown, label };
  },
}).mount("#mediaApp");
})();

/* ============ 4. BANNER, LETTERS, CURSOR GLOW ============ */
(() => {
/* ============ EDIT YOUR STUFF HERE ============ */
const BANNER = [
  "welcome to my little corner ♡",
  "currently learning web programming",
  "go drink some water",
];
const NOTES = [
  "Hi! Thank you for stopping by. I hope today is kind to you.",
  "Small progress still counts.",
  "Take a break. The bug will wait for you.",
  "You deserve a little treat today.",
  "If nobody told you yet: you're doing okay.",
  "Remember to drink water",
  "Someone will always love you",
];

const RECEIVED = [
  { name: "Sample friend", category: "Design", date: "Dec 2026", text: "Your website is so cute!" },
  { name: "Sample classmate", category: "Just saying hi", date: "Dec 2026", text: "Good luck on your finals, Olah." },
];
const GLOW_ON = [".hero", "#about", "#friends", "#note"];   // where the cursor shadow appears
const FORM_URL = "https://formspree.io/f/YOUR_ID";          // paste your own link
/* ============================================== */

const make = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };
const hero = document.querySelector(".hero"), main = document.querySelector("main");

/* 1. moving banner (two identical halves = seamless loop) */
const banner = make('<div class="banner"><div class="track"></div></div>');
for (let half = 0; half < 2; half++) {
  const group = make("<div></div>");
  if (half) group.setAttribute("aria-hidden", "true");
  for (let r = 0; r < 3; r++) BANNER.forEach(text => {
    const s = document.createElement("span");
    s.textContent = text;
    group.appendChild(s);
  });
  banner.firstChild.appendChild(group);
}
hero.after(banner);

/* 2 + 3. envelope, letter writing and the wall of letters */
const section = make(`
<section class="block" id="note">
  <div class="post">
    <div class="open-side">
      <h2>Open a letter</h2>
      <button class="envelope" id="noteBtn" type="button" >
        <span class="letter" id="letter" aria-live="polite"></span><span class="flap"></span><span class="seal">♡</span>
      </button>
      <p class="lead" id="hint">Tap the envelope.</p>
    </div>
    <div>
      <h2>Write me a letter</h2>
      <form id="fbForm" class="card">
        <input name="name" placeholder="Your name (optional)" aria-label="Your name">
        <select name="category" aria-label="Category">
          <option>Design</option><option>Suggestion</option><option>Just saying hi</option>
        </select>
        <textarea name="message" rows="6" placeholder="Dear Olah…" aria-label="Your letter" required></textarea>
        <button class="pill" type="submit">Send letter</button>
        <p id="fbStatus" aria-live="polite"></p>
      </form>
    </div>
    <div>
      <h2>Notes for me</h2>
      <div class="wall" id="wall"></div>
    </div>
  </div>
</section>`);
main.appendChild(section);

function addCard(note) {
  const card = make('<article class="card"><b></b><small></small><p></p></article>');
  card.querySelector("b").textContent = note.name;
  card.querySelector("small").textContent = note.category + " • " + note.date;
  card.querySelector("p").textContent = note.text;
  document.getElementById("wall").prepend(card);       // newest on top
}
let posted = [];                                       // notes posted from this browser
try { posted = JSON.parse(localStorage.getItem("myNotes")) || []; } catch {}
[...RECEIVED, ...posted].forEach(addCard);

const env = document.getElementById("noteBtn"), letter = document.getElementById("letter");
let last = -1;
env.onclick = () => {
  let n;
  do n = Math.floor(Math.random() * NOTES.length); while (n === last && NOTES.length > 1);
  last = n;
  env.classList.remove("open");
  setTimeout(() => {
    letter.textContent = NOTES[n];
    env.classList.add("open");
    document.getElementById("hint").textContent = "Tap again for another one.";
  }, 350);
};

const form = document.getElementById("fbForm"), status = document.getElementById("fbStatus");
form.addEventListener("keydown", e => e.stopPropagation());   // arrows shouldn't move your carousel
form.addEventListener("submit", async e => {
  e.preventDefault();
  const data = new FormData(form);
  const note = {
    name: data.get("name").trim() || "Anonymous",
    category: data.get("category"),
    date: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
    text: data.get("message").trim()
  };
  if (!note.text) return;
  addCard(note);                                        // shows up beside the form right away
  document.getElementById("wall").scrollTop = 0;
  posted.push(note);
  try { localStorage.setItem("myNotes", JSON.stringify(posted)); } catch {}
  form.reset();
  status.textContent = "Posted ♡";
  if (FORM_URL.includes("YOUR_ID")) return;             // no email copy until you add your link
  try {
    const res = await fetch(FORM_URL, { method: "POST", body: data, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error();
    status.textContent = "Posted and sent to me ♡";
  } catch { status.textContent = "Posted here, but it couldn't be sent to me."; }
});

/* 4. soft shadow that follows the cursor */
if (matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
  const glow = make('<div class="glow" aria-hidden="true"></div>');
  document.body.appendChild(glow);
  let x = 0, y = 0, gx = 0, gy = 0;
  addEventListener("pointermove", e => {
    x = e.clientX; y = e.clientY;
    glow.classList.toggle("on", !!e.target.closest(GLOW_ON.join(",")));
  });
  document.documentElement.addEventListener("pointerleave", () => glow.classList.remove("on"));
  (function follow() {
    gx += (x - gx) * .12; gy += (y - gy) * .12;
    glow.style.translate = `${gx}px ${gy}px`;
    requestAnimationFrame(follow);
  })();
}
})();
