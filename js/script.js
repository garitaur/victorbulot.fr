"use strict";
/* ===================== Outils ===================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const racine = document.documentElement;
const mqCalme = matchMedia("(prefers-reduced-motion: reduce)");
const calme = () => mqCalme.matches;
const sourisFine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const pause = ms => new Promise(r => setTimeout(r, ms));
// Le stockage peut être bloqué (navigation privée) : le site fonctionne alors sans mémoire.
const memoire = {
  lire(k) { try { return localStorage.getItem("bulot." + k); } catch { return null; } },
  ecrire(k, v) { try { localStorage.setItem("bulot." + k, v); } catch {} },
};
CONFIG.infos.annee = new Date().getFullYear();

const etat = { reel: false, nuit: false, son: false, clics: 0, fuites: 0, capitule: false, secondes: 0, tamponne: false, cafes: 0, secrets: new Set() };

// Choisit la variante du texte, insère les infos, pose les espaces insécables du français.
function dire(v) {
  if (Array.isArray(v)) v = (etat.nuit && v[2]) || v[etat.reel ? 1 : 0];
  return v.replace(/\{(\w+)\}/g, (m, k) => CONFIG.infos[k] ?? m).replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
}
const t = cle => dire(CONFIG.textes[cle]);
function el(tag, classe, html) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (html != null) e.innerHTML = html;
  return e;
}
function avis(texte) {
  const a = el("p", "avisbref", dire(texte));
  $("#avis").append(a);
  setTimeout(() => a.remove(), 5000);
}

/* ===================== Son (coupé par défaut) ===================== */
let audio;
function jouer(...notes) {
  if (!etat.son) return;
  audio ||= new AudioContext();
  notes.forEach((f, i) => {
    const o = audio.createOscillator(), g = audio.createGain(), d = audio.currentTime + i * .09;
    o.type = "triangle"; o.frequency.value = f;
    g.gain.setValueAtTime(.08, d); g.gain.exponentialRampToValueAtTime(.001, d + .22);
    o.connect(g).connect(audio.destination); o.start(d); o.stop(d + .24);
  });
}
function afficherSon() {
  $("#son").textContent = etat.son ? CONFIG.son.actif : CONFIG.son.coupe;
  $("#son").setAttribute("aria-pressed", etat.son);
}
$("#son").onclick = () => { etat.son = !etat.son; afficherSon(); jouer(440, 660); };

/* ===================== Liens ===================== */
const aRemplir = u => u.startsWith("[");
const NOMS = { email: "Email", github: "GitHub", linkedin: "LinkedIn" };
function poserLien(a, cle) {
  const u = CONFIG.liens[cle];
  if (aRemplir(u)) {
    a.href = "#contact";
    a.onclick = e => { e.preventDefault(); avis(`${NOMS[cle]} : à renseigner dans CONFIG.liens.${cle}. Le stagiaire est au courant.`); };
  } else if (cle === "email") a.href = "mailto:" + u;
  else { a.href = u; a.target = "_blank"; a.rel = "noopener"; }
}
$$("[data-lien]").forEach(a => poserLien(a, a.dataset.lien));
for (const cle of Object.keys(NOMS)) {
  const li = el("li"), a = el("a", "lien inline-flex min-h-11 items-center break-all");
  a.textContent = `${NOMS[cle]}\u00a0: ${CONFIG.liens[cle].replace(/^https?:\/\/(www\.)?|\/$/g, "")}`;
  poserLien(a, cle); li.append(a); $("#liens").append(li);
}

/* ===================== Succès ===================== */
const TOTAL = Object.keys(CONFIG.secrets).length;
function afficherSecrets() {
  const n = `${etat.secrets.size}/${TOTAL}`;
  $("#compteur").textContent = n;
  $("#compteur2").textContent = `${n} secrets trouvés`;
  $("#badges").replaceChildren(...Object.entries(CONFIG.secrets).map(([id, [nom, indice]]) => {
    const ok = etat.secrets.has(id);
    return el("li", "succes" + (ok ? " ok" : ""), ok ? `<strong>${nom}</strong><br>Secret trouvé` : `<strong>Secret verrouillé</strong><br>${dire(indice)}`);
  }));
}
function trouver(id) {
  if (etat.secrets.has(id)) return;
  etat.secrets.add(id);
  memoire.ecrire("secrets", JSON.stringify([...etat.secrets]));
  avis(`Secret trouvé : ${CONFIG.secrets[id][0]} (${etat.secrets.size}/${TOTAL})`);
  jouer(523, 659, 784);
  afficherSecrets(); afficherAudit();
}
try { JSON.parse(memoire.lire("secrets") || "[]").forEach(s => s in CONFIG.secrets && etat.secrets.add(s)); } catch {}

/* ===================== Textes et modes ===================== */
function afficherTextes() {
  racine.classList.toggle("reel", etat.reel);
  racine.classList.toggle("nuit", etat.nuit);
  $("#mode").setAttribute("aria-checked", etat.reel);
  $$("[data-t]").forEach(e => { e.innerHTML = t(e.dataset.t); });
  $("#services").replaceChildren(...CONFIG.services.map(([nom, detail]) =>
    el("li", "service grid gap-x-6 sm:grid-cols-2", `<strong class="font-semibold">${nom}</strong><span class="text-[#B7BBC8]">${dire(detail)}</span>`)));
  $("#commits").replaceChildren(...CONFIG.commits.map(c =>
    el("li", "commit" + (c.branche ? " branche" : ""),
      (c.branche ? '<svg class="courbe" viewBox="0 0 24 74" preserveAspectRatio="none" aria-hidden="true"><path d="M1 0C1 18 21 12 21 32S1 54 1 74"/></svg>' : "") +
      `<span class="hash">${c.hash}${c.ref ? ` (${c.ref})` : ""}</span><p class="text-lg leading-snug font-semibold">${dire(c.msg)}</p><p class="doux">${dire(c.detail)}</p>`)));
  CONFIG.stats.forEach(s => { $(`#nom-${s.id}`).innerHTML = dire(s.nom); });
  if (etat.capitule) $("#fuyant").innerHTML = t("contact.capitule");
  if (!etat.fuites) $("#tentatives").textContent = t("contact.repos");
  if (statsFinies) $("#source").textContent = t("stats.source");
  afficherSecrets(); afficherAudit();
  replacerFuyant();
}
$("#mode").onclick = () => {
  etat.reel = !etat.reel;
  memoire.ecrire("mode", etat.reel ? "reel" : "recruteur");
  afficherTextes(); jouer(etat.reel ? 330 : 494);
  if (etat.reel) trouver("reel");
};

/* ===================== Infobulles ===================== */
const bulle = $("#bulle");
function montrerBulle(e) {
  bulle.innerHTML = t(e.dataset.tip); bulle.hidden = false;
  e.setAttribute("aria-describedby", "bulle");
  const r = e.getBoundingClientRect(), b = bulle.getBoundingClientRect();
  bulle.style.left = borne(r.left, 12, innerWidth - b.width - 12) + "px";
  bulle.style.top = (r.top - b.height - 10 < 70 ? r.bottom + 10 : r.top - b.height - 10) + "px";
}
const cacherBulle = () => { bulle.hidden = true; };
$$("[data-tip]").forEach(e => {
  e.addEventListener("pointerenter", () => montrerBulle(e));
  e.addEventListener("focus", () => montrerBulle(e));
  e.addEventListener("click", () => montrerBulle(e));
  e.addEventListener("pointerleave", cacherBulle);
  e.addEventListener("blur", cacherBulle);
});
addEventListener("scroll", cacherBulle, { passive: true });
addEventListener("keydown", e => { if (e.key === "Escape") cacherBulle(); });

/* ===================== Apparition et relief ===================== */
if (!calme()) {
  racine.classList.add("anim");
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vu"); io.unobserve(e.target); } }), { threshold: .06 });
  $$(".carte").forEach(c => io.observe(c));
}
if (sourisFine) $$("[data-relief]").forEach(c => {
  c.addEventListener("pointermove", e => {
    if (calme()) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = `perspective(1400px) rotateX(${-y * 2.6}deg) rotateY(${x * 2.6}deg) translateZ(8px)`;
    c.classList.add("souleve");
  });
  c.addEventListener("pointerleave", () => { c.style.transform = ""; c.classList.remove("souleve"); });
});

/* ===================== Canvas : boucle active seulement à l'écran ===================== */
function scene(canvas, dessiner) {
  const ctx = canvas.getContext("2d");
  let L = 0, H = 0, visible = false, id = 0, avant = 0;
  const rendre = dt => { if (L && H) dessiner(ctx, L, H, dt); };
  function boucle(now) {
    id = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(50, now - avant);
    if (dt >= 15) { avant = now; rendre(dt); }
    if (!calme()) id = requestAnimationFrame(boucle);
  }
  const relancer = () => { if (!id) id = requestAnimationFrame(boucle); };
  new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio || 1, 2);
    L = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = L * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    rendre(0);
  }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) relancer(); }).observe(canvas);
  document.addEventListener("visibilitychange", relancer);
  return relancer; // en mouvement réduit : redessine une seule image
}

/* ===================== Le bulot : une hélicospirale, comme les vrais ===================== */
const coquille = (() => {
  const TOURS = 6, PAS = 34, COTES = 14, N = TOURS * PAS, TAU = Math.PI * 2, b = Math.log(1.62) / TAU;
  const anneaux = [];
  for (let i = 0; i <= N; i++) {
    const u = i / PAS * TAU, k = Math.exp(b * (u - TOURS * TAU)), cote = 1 + .045 * Math.cos(u * 11);
    const levre = 1 + .22 * Math.max(0, (i - N + 9) / 9) ** 2;
    const point = (dr, dy) => { const R = k * (.82 + dr); return [R * Math.cos(u), k * 3.7 + k * dy - 2.6, R * Math.sin(u)]; };
    const a = { c: point(0, 0), p: [] };
    for (let j = 0; j < COTES; j++) { const v = j / COTES * TAU; a.p.push(point(.9 * cote * levre * Math.cos(v), 1.3 * levre * Math.sin(v) + (Math.sin(v) > .8 ? .22 * (levre - 1) * 5 : 0))); }
    anneaux.push(a);
  }
  return { anneaux, N, COTES };
})();
let angle = 4.6, elan = 0;
const redessinerCoquille = scene($("#coquille"), (ctx, L, H, dt) => {
  elan *= .94;
  angle += dt * (etat.nuit ? .00008 : .00035) + elan;
  const ca = Math.cos(angle), sa = Math.sin(angle), cz = Math.cos(.42), sz = Math.sin(.42), cx = Math.cos(.28), sx = Math.sin(.28);
  const E = Math.min(L / 4.6, H / 5.9);
  const tourner = ([x, y, z]) => {
    const X = x * ca - z * sa, Z = x * sa + z * ca, Y = y * cx - Z * sx, Z2 = y * sx + Z * cx;
    return [X * cz - Y * sz, X * sz + Y * cz, Z2];
  };
  const { anneaux, N, COTES } = coquille, A = anneaux.map(a => ({ c: tourner(a.c), p: a.p.map(tourner) })), faces = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < COTES; j++) {
    const j2 = (j + 1) % COTES, p = A[i].p[j], q = A[i + 1].p[j], r = A[i + 1].p[j2], s = A[i].p[j2];
    const ux = r[0] - p[0], uy = r[1] - p[1], uz = r[2] - p[2], vx = s[0] - q[0], vy = s[1] - q[1], vz = s[2] - q[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1, c = A[i].c, sens = nx * (p[0] - c[0]) + ny * (p[1] - c[1]) + nz * (p[2] - c[2]) > 0 ? 1 : -1;
    nx *= sens / l; ny *= sens / l; nz *= sens / l;
    if (nz < -.05) continue;
    const lum = borne(.16 + .95 * Math.max(0, -.45 * nx - .6 * ny + .66 * nz), 0, 1) * (j % 2 ? 1 : .9) * (etat.nuit ? .72 : 1);
    faces.push([(p[2] + q[2] + r[2] + s[2]) / 4, [p, q, r, s], lum]);
  }
  const bord = A[N];
  faces.push([bord.p.reduce((m, p) => m + p[2], 0) / COTES, bord.p, -1]);
  faces.sort((a, b) => a[0] - b[0]);
  ctx.clearRect(0, 0, L, H);
  ctx.lineJoin = "round"; ctx.lineWidth = .7;
  for (const [, pts, lum] of faces) {
    ctx.beginPath();
    for (const p of pts) ctx.lineTo(L / 2 + p[0] * E, H / 2 + p[1] * E);
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = lum < 0 ? "#0B1112" : `rgb(${36 + 219 * lum | 0},${40 + 192 * lum | 0},${36 + 122 * lum | 0})`;
    ctx.fill(); ctx.stroke();
  }
});
$("#coquille").addEventListener("pointermove", e => { if (calme()) angle += e.movementX * .01; else elan = borne(elan + e.movementX * .0009, -.09, .09); redessinerCoquille(); });

/* ===================== Ciel de webuleux.com ===================== */
const carteWeb = $("#webuleux"), souris = { x: -999, y: -999 };
let etoiles = [], vitesse = 0, depart = false;
const redessinerCiel = scene($("#ciel"), (ctx, L, H, dt) => {
  const voulu = borne(Math.round(L * H / 7500), 45, 130);
  if (etoiles.length !== voulu) etoiles = Array.from({ length: voulu }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7, vx: (Math.random() - .5) * .00001 }));
  if (depart) vitesse = Math.min(vitesse + dt * .0022, 2.6);
  ctx.clearRect(0, 0, L, H);
  const pts = etoiles.map(e => {
    e.x = (e.x + e.vx * dt + 1) % 1; e.y = (e.y + vitesse * e.z * dt / H) % 1;
    let x = e.x * L, y = e.y * H; const dx = souris.x - x, dy = souris.y - y, d = Math.hypot(dx, dy);
    if (d < 170 && !depart) { x += dx * .1 * (1 - d / 170); y += dy * .1 * (1 - d / 170); }
    return { x, y, z: e.z, d };
  });
  if (!depart) {
    ctx.lineWidth = 1;
    const proches = pts.filter(p => p.d < 190);
    for (let i = 0; i < proches.length; i++) {
      const a = proches[i];
      for (let j = i + 1; j < proches.length; j++) {
        const c = proches[j], d = Math.hypot(a.x - c.x, a.y - c.y);
        if (d < 130) { ctx.strokeStyle = `rgba(246,222,141,${.55 * (1 - d / 130)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke(); }
      }
    }
  }
  for (const p of pts) {
    ctx.fillStyle = `rgba(226,230,245,${.25 + p.z * .6})`;
    const r = p.z * 1.5, trait = vitesse * p.z * 70;
    if (trait > 3) ctx.fillRect(p.x, p.y - trait, r, trait); else { ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); }
  }
});
const suivreCiel = e => { const r = $("#ciel").getBoundingClientRect(); souris.x = e.clientX - r.left; souris.y = e.clientY - r.top; redessinerCiel(); };
carteWeb.addEventListener("pointermove", suivreCiel);
carteWeb.addEventListener("pointerdown", suivreCiel);
carteWeb.addEventListener("pointerleave", () => { souris.x = souris.y = -999; redessinerCiel(); });

const decoller = $("#decoller");
decoller.href = CONFIG.liens.webuleux;
decoller.addEventListener("click", e => {
  if (calme() || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (depart) return;
  depart = true; carteWeb.classList.add("decollage");
  $("span", decoller).innerHTML = t("web.depart");
  jouer(196, 262, 330, 392, 523, 659);
  setTimeout(() => { location.href = CONFIG.liens.webuleux; }, 1350);
});
// Retour arrière du navigateur : on repose la fusée.
addEventListener("pageshow", e => { if (e.persisted) { depart = false; vitesse = 0; carteWeb.classList.remove("decollage"); afficherTextes(); } });

/* ===================== Stats ===================== */
let statsFinies = false, emballement = 0;
const nombre = n => Math.round(n).toLocaleString("fr-FR");
CONFIG.stats.forEach(s => {
  const d = el("div", "flex flex-col-reverse");
  d.innerHTML = `<dt id="nom-${s.id}" class="mt-1"></dt><dd id="val-${s.id}" class="chiffre">0</dd>`;
  $("#chiffres").append(d);
  if (s.id === "cafe") etat.cafes = s.valeur;
});
$("#source").textContent = t("stats.charge");
function finirStats() {
  statsFinies = true;
  CONFIG.stats.forEach(s => { $(`#val-${s.id}`).textContent = nombre(s.id === "cafe" ? etat.cafes : s.valeur); });
  $("#source").textContent = t("stats.source");
}
new IntersectionObserver((es, io) => {
  if (!es[0].isIntersecting) return;
  io.disconnect();
  if (calme()) return finirStats();
  const debut = performance.now(), duree = 1800;
  (function compter(now) {
    const p = borne((now - debut) / duree, 0, 1), f = 1 - (1 - p) ** 4;
    if (p === 1) return finirStats();
    CONFIG.stats.forEach(s => { $(`#val-${s.id}`).textContent = nombre(s.valeur * f); });
    requestAnimationFrame(compter);
  })(debut);
}, { threshold: .5 }).observe($("#chiffres"));
setInterval(() => {
  if (!etat.nuit || !statsFinies || document.hidden) return;
  emballement = Math.min(emballement + 1, 400);
  etat.cafes += Math.ceil(emballement / 6);
  $("#val-cafe").textContent = nombre(etat.cafes);
}, 350);

/* ===================== Bouton rouge ===================== */
const rouge = $("#rouge");
let chaosEnCours = false;
rouge.onclick = async () => {
  if (chaosEnCours) return;
  chaosEnCours = true;
  rouge.setAttribute("aria-disabled", "true");
  const phrases = CONFIG.chaos, message = el("div", "annonce", dire(phrases[Math.min(etat.clics, phrases.length - 1)]));
  message.setAttribute("role", "alert");
  etat.clics++;
  document.body.append(message);
  jouer(220, 185, 155, 110);
  let confettis;
  if (!calme()) {
    $$(".carte").forEach(c => { c.style.rotate = (Math.random() < .5 ? -1 : 1) * (2 + Math.random() * 5) + "deg"; c.style.translate = `${Math.random() * 16 - 8}px ${Math.random() * 30}px`; });
    confettis = lancerConfettis();
  }
  await pause(3000);
  message.remove(); confettis?.remove();
  $$(".carte").forEach(c => { c.style.rotate = c.style.translate = ""; });
  rouge.removeAttribute("aria-disabled");
  chaosEnCours = false;
  trouver("chaos"); afficherAudit();
};
function lancerConfettis() {
  const c = el("canvas"); c.id = "confettis"; c.width = innerWidth; c.height = innerHeight; c.setAttribute("aria-hidden", "true");
  document.body.append(c);
  const ctx = c.getContext("2d"), teintes = ["#F6DE8D", "#EEF2EC", "#D03527", "#8FA6A5"];
  const bulot = new Path2D($("#bulot path").getAttribute("d"));
  const morceaux = Array.from({ length: innerWidth < 640 ? 90 : 170 }, (_, i) => ({ x: Math.random() * c.width, y: -Math.random() * c.height, vx: Math.random() * 2 - 1, vy: c.height * (.009 + Math.random() * .006), a: Math.random() * 6, va: Math.random() * .16 - .08, t: teintes[i % 4], bulot: i % 9 === 0, l: 6 + Math.random() * 7 }));
  let avant = performance.now();
  (function tomber(now) {
    if (!c.isConnected) return;
    const k = Math.max(0, now - avant) / 16.7; avant = now; // même vitesse à 30, 60 ou 120 images par seconde
    ctx.clearRect(0, 0, c.width, c.height);
    for (const m of morceaux) {
      m.x += m.vx * k; m.y += m.vy * k; m.a += m.va * k;
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a); ctx.fillStyle = m.t;
      if (m.bulot) { ctx.translate(-16, -16); ctx.fill(bulot); } else ctx.fillRect(-m.l / 2, -m.l / 4, m.l, m.l / 2);
      ctx.restore();
    }
    requestAnimationFrame(tomber);
  })(avant);
  return c;
}

/* ===================== Bouton fuyant ===================== */
const zone = $("#zone"), fuyant = $("#fuyant"), pos = { x: 0, y: 0 };
let derniereFuite = -1e4;
function placer(x, y) { pos.x = x; pos.y = y; fuyant.style.translate = `${x}px ${y}px`; }
function centrer() { placer((zone.clientWidth - fuyant.offsetWidth) / 2, (zone.clientHeight - fuyant.offsetHeight) / 2); }
function replacerFuyant() {
  if (!etat.fuites || etat.capitule) return centrer();
  placer(borne(pos.x, 6, zone.clientWidth - fuyant.offsetWidth - 6), borne(pos.y, 6, zone.clientHeight - fuyant.offsetHeight - 6));
}
function fuir(clientX, clientY) {
  const now = performance.now();
  if (etat.capitule || now - derniereFuite < 260) return;
  derniereFuite = now;
  etat.fuites++;
  afficherAudit();
  if (etat.fuites >= CONFIG.fuite.maximum) {
    etat.capitule = true;
    fuyant.innerHTML = t("contact.capitule"); centrer();
    $("#tentatives").textContent = dire(CONFIG.fuite.capitulation);
    trouver("capitulation");
    return;
  }
  const z = zone.getBoundingClientRect(), l = fuyant.offsetWidth, h = fuyant.offsetHeight, x = clientX - z.left, y = clientY - z.top;
  // Terrain de jeu : l'intersection de la zone et de l'écran.
  const maxX = zone.clientWidth - l - 6, basZone = zone.clientHeight - h - 6;
  const minY = borne(($("header").offsetHeight) - z.top + 6, 6, basZone), maxY = borne(innerHeight - z.top - h - 6, minY, basZone);
  const ecart = p => Math.hypot(p.x + l / 2 - x, p.y + h / 2 - y);
  const essais = Array.from({ length: 24 }, () => ({ x: 6 + Math.random() * (maxX - 6), y: minY + Math.random() * (maxY - minY) })).sort((a, b) => ecart(b) - ecart(a));
  const cible = essais[Math.random() * 5 | 0];
  placer(cible.x, cible.y);
  const phrases = CONFIG.fuite.phrases;
  $("#tentatives").textContent = dire(`Tentative ${etat.fuites} sur ${CONFIG.fuite.maximum}. ${phrases[(etat.fuites - 1) % phrases.length]}`);
  jouer(700 + etat.fuites * 60);
}
function approcher(e) {
  if (etat.capitule) return;
  const z = zone.getBoundingClientRect(), x = e.clientX - z.left, y = e.clientY - z.top;
  const dx = Math.max(pos.x - x, 0, x - pos.x - fuyant.offsetWidth), dy = Math.max(pos.y - y, 0, y - pos.y - fuyant.offsetHeight);
  if (Math.hypot(dx, dy) < 26 || (e.type === "pointerdown" && e.target === fuyant)) fuir(e.clientX, e.clientY);
}
zone.addEventListener("pointermove", approcher);
zone.addEventListener("pointerdown", approcher);
fuyant.addEventListener("click", e => {
  if (!etat.capitule) {
    // Au clavier (detail 0), chaque appui compte comme une tentative.
    if (e.detail === 0) { const r = fuyant.getBoundingClientRect(); fuir(r.left + r.width / 2, r.top + r.height / 2); }
  } else if (performance.now() - derniereFuite > 700) avis(CONFIG.fuite.apres);
});
new ResizeObserver(replacerFuyant).observe(zone);

/* ===================== Terminal ===================== */
const sortie = $("#sortie"), saisie = $("#saisie"), T = CONFIG.terminal, historique = [];
let curseur = 0, inconnues = 0, cafesServis = 0;
function ligne(html, classe) { const d = el("div", classe, html); sortie.append(d); sortie.scrollTop = sortie.scrollHeight; return d; }
const commandes = {
  help() { for (const [c, d] of Object.entries(T.aide)) ligne(`<button type="button" class="lien text-(--mayo)" data-cmd="${c}">${c}</button>  ${dire(d)}`); },
  coffee() { ligne(dire(T.coffee[Math.min(cafesServis++, T.coffee.length - 1)])); etat.cafes++; if (statsFinies) $("#val-cafe").textContent = nombre(etat.cafes); },
  secret() { ligne(dire(T.secret)); trouver("secret"); },
  webuleux() { ligne(dire(T.webuleux)); ligne(`<a class="lien" href="${CONFIG.liens.webuleux}" target="_blank" rel="noopener">Ouvrir webuleux.com</a>`); },
  iut() { ligne(dire(T.iut)); },
  async "sudo hire victor"() {
    for (const l of T.embauche) { ligne(dire(l)); await pause(650); }
    const a = el("a", "lien", t("contact.vrai")); poserLien(a, "email"); ligne("").append(a); sortie.scrollTop = sortie.scrollHeight;
  },
  "3h"() { if (etat.nuit) { quitterNuit(); ligne(dire(T.nuitOff)); } else { entrerNuit(); ligne(dire(T.nuitOn)); } },
  async audit() { await deliberer(); ligne(dire(resume())); ligne(`<a class="lien" href="#audit">${dire(T.audit)}</a>`); },
  clear() { sortie.replaceChildren(); },
};
function executer(brut) {
  const cmd = brut.trim().replace(/\s+/g, " ");
  if (!cmd) return;
  if (historique.at(-1) !== cmd) historique.push(cmd);
  curseur = historique.length;
  ligne("", "mt-2").textContent = "bulot $ " + cmd;
  const cle = cmd.toLowerCase();
  if (Object.hasOwn(commandes, cle)) commandes[cle]();
  else {
    // La saisie du visiteur passe par textContent, jamais par innerHTML.
    const [avant, apres] = dire(T.inconnu[inconnues++ % T.inconnu.length]).split("{cmd}");
    ligne("").textContent = avant + cmd + apres;
  }
  sortie.scrollTop = sortie.scrollHeight;
}
$("#invite").addEventListener("submit", e => { e.preventDefault(); executer(saisie.value); saisie.value = ""; });
saisie.addEventListener("keydown", e => {
  if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
  e.preventDefault();
  curseur = borne(curseur + (e.key === "ArrowUp" ? -1 : 1), 0, historique.length);
  saisie.value = historique[curseur] ?? "";
});
$("#puces").append(...T.puces.map(c => { const b = el("button", "puce", c); b.type = "button"; b.dataset.cmd = c; return b; }));
$("#terminal").addEventListener("click", e => {
  const b = e.target.closest("[data-cmd]");
  if (b) executer(b.dataset.cmd);
  else if (sourisFine && e.target.closest("#sortie") && !e.target.closest("a") && !String(getSelection())) saisie.focus({ preventScroll: true });
});

/* ===================== 3h du matin ===================== */
const parametre = new URLSearchParams(location.search).get("heure");
const heureForcee = /^\d{1,2}$/.test(parametre ?? "") && +parametre < 24 ? +parametre : null;
const ilEstTard = () => (heureForcee ?? new Date().getHours()) < 5;
const dormeur = $("#dormeur"), ombre = { x: innerWidth / 2, y: innerHeight / 2, cx: innerWidth / 2, cy: innerHeight / 2 };
function entrerNuit() {
  if (etat.nuit) return;
  etat.nuit = true; emballement = 0;
  $("#lampe").hidden = $("#lumiere").hidden = false;
  poserQuestion(); afficherTextes(); trouver("3h"); redessinerCoquille();
  if (sourisFine && !calme()) { dormeur.hidden = false; somnoler(); }
}
function quitterNuit() {
  etat.nuit = false;
  $("#lampe").hidden = $("#lumiere").hidden = $("#insomnie").hidden = dormeur.hidden = true;
  etat.cafes = CONFIG.stats.find(s => s.id === "cafe")?.valeur ?? 0;
  if (statsFinies) finirStats();
  afficherTextes(); redessinerCoquille();
}
function somnoler() {
  if (dormeur.hidden) return;
  ombre.x += (ombre.cx + 16 - ombre.x) * .035; ombre.y += (ombre.cy + 20 - ombre.y) * .035;
  dormeur.style.transform = `translate(${ombre.x}px,${ombre.y}px)`;
  requestAnimationFrame(somnoler);
}
addEventListener("pointermove", e => {
  if (!etat.nuit) return;
  ombre.cx = e.clientX; ombre.cy = e.clientY;
  $("#lampe").style.setProperty("--mx", e.clientX + "px"); $("#lampe").style.setProperty("--my", e.clientY + "px");
}, { passive: true });
function poserQuestion() {
  $("#insomnie").hidden = false;
  $("#question").textContent = t("nuit.question");
  $("#reponses").replaceChildren(...Object.entries(CONFIG.nuit).map(([choix, reponse]) => {
    const b = el("button", "bouton bg-(--encre) text-(--texte)", choix); b.type = "button";
    b.onclick = () => {
      $("#question").textContent = dire(reponse);
      const f = el("button", "bouton border border-(--encre)", t("nuit.fermer")); f.type = "button";
      f.onclick = () => { $("#insomnie").hidden = true; };
      $("#reponses").replaceChildren(f); f.focus({ preventScroll: true });
    };
    return b;
  }));
}
$("#lumiere").onclick = () => { quitterNuit(); $("#mode").focus({ preventScroll: true }); try { sessionStorage.setItem("bulot.jour", "1"); } catch {} };

/* ===================== Diplôme ===================== */
const dialogue = $("#diplome"), D = CONFIG.diplome;
$("#fermer").textContent = D.fermer; $("#telecharger").textContent = D.telecharger;
$("#parchemin").setAttribute("aria-label", `${D.titre}, ${D.decerne} ${D.nom}. ${D.exploit}, ${D.mention}. ${D.avertissement.join(" ")}`);
async function ouvrirDiplome() {
  if (dialogue.open) return;
  dialogue.showModal();
  try { await Promise.all([document.fonts.load('700 60px "Mona Sans"'), document.fonts.load('60px "Reenie Beanie"')]); } catch {}
  const c = $("#parchemin"), x = c.getContext("2d"), L = c.width, H = c.height, encre = "#1B2420";
  x.fillStyle = "#FAF0CB"; x.fillRect(0, 0, L, H);
  // Guilloches : la même spirale que la coquille, en version administrative.
  x.strokeStyle = "#C9AE5A"; x.lineWidth = 1.2;
  for (let k = 0; k < 7; k++) {
    x.beginPath();
    for (let a = 0; a <= 1; a += .0008) {
      const P = 2 * (L - 100 + H - 100), d = a * P, o = 14 * Math.sin(a * Math.PI * 2 * 60 + k * .9);
      const w = L - 100, h = H - 100; let px, py;
      if (d < w) { px = 50 + d; py = 50 + o; } else if (d < w + h) { px = 50 + w + o; py = 50 + d - w; } else if (d < 2 * w + h) { px = 50 + 2 * w + h - d; py = 50 + h + o; } else { px = 50 + o; py = 50 + P - d; }
      x.lineTo(px, py);
    }
    x.stroke();
  }
  x.strokeStyle = encre; x.lineWidth = 3; x.strokeRect(84, 84, L - 168, H - 168);
  x.fillStyle = encre; x.textAlign = "center";
  const ecrire = (texte, y, taille, graisse = 400, police = '"Mona Sans", sans-serif', px = L / 2, max = L - 260) => { x.font = `${graisse} ${taille}px ${police}`; x.fillText(dire(texte), px, y, max); };
  const main = '"Reenie Beanie", cursive';
  ecrire(D.entete, 178, 30, 500);
  ecrire(D.titre, 308, 116, 700);
  ecrire(D.decerne, 384, 32);
  ecrire(D.nom, 512, 128, 400, main);
  x.fillRect(L / 2 - 330, 540, 660, 2);
  ecrire(D.exploit, 632, 62, 680);
  ecrire(D.mention, 694, 34);
  D.signatures.forEach((s, i) => {
    const px = i ? L - 380 : 380;
    x.fillRect(px - 170, 872, 340, 2); ecrire(s, 912, 26, 400, undefined, px, 400);
    if (!i) ecrire("V. Bulot", 856, 88, 400, main, px, 330);
  });
  const bulot = new Path2D($("#bulot path").getAttribute("d"));
  const dessinerBulot = (px, py, e, r, couleur) => { x.save(); x.translate(px, py); x.rotate(r); x.scale(e, e); x.translate(-16, -16); x.fillStyle = couleur; x.fill(bulot); x.restore(); };
  dessinerBulot(L - 380, 822, 2.5, .35, encre);
  // Sceau
  x.beginPath();
  for (let i = 0; i < 48; i++) { const r = i % 2 ? 92 : 104, a = i / 48 * Math.PI * 2; x.lineTo(L / 2 + r * Math.cos(a), 832 + r * Math.sin(a)); }
  x.closePath(); x.fillStyle = encre; x.fill();
  dessinerBulot(L / 2, 832, 3.7, -.2, "#F6DE8D");
  x.fillStyle = encre;
  D.avertissement.forEach((s, i) => ecrire(s, 982 + i * 32, 23));
  trouver("diplome");
}
$("#fermer").onclick = () => dialogue.close();
dialogue.addEventListener("click", e => { if (e.target === dialogue) dialogue.close(); });
$("#telecharger").onclick = async () => {
  const b = $("#telecharger"); b.textContent = dire(D.charge);
  const [blob] = await Promise.all([new Promise(r => $("#parchemin").toBlob(r, "image/png")), pause(600)]);
  b.textContent = D.telecharger;
  const a = el("a"); a.href = URL.createObjectURL(blob); a.download = D.fichier; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
let touches = 0, dernierTap = 0;
$("#nom").addEventListener("click", e => { touches = e.timeStamp - dernierTap < 600 ? touches + 1 : 1; dernierTap = e.timeStamp; if (touches === 3) { touches = 0; ouvrirDiplome(); } });
const KONAMI = "ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a";
let frappes = [];
addEventListener("keydown", e => { frappes = [...frappes, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-10); if (frappes.join(" ") === KONAMI) { e.preventDefault(); ouvrirDiplome(); } });

/* ===================== Audit inversé ===================== */
const demi = n => Math.round(n * 2) / 2;
const enFr = n => String(n).replace(".", ",");
function bilan() {
  const n = etat.secrets.size;
  // [note sur 5, niveau d'appréciation de 0 à 3]
  const notes = {
    patience: [demi(Math.min(etat.fuites, 8) / 8 * 5), etat.fuites === 0 ? 0 : etat.fuites < 4 ? 1 : etat.fuites < 8 ? 2 : 3],
    obeissance: [[5, 2, 1, 0][Math.min(etat.clics, 3)], Math.min(etat.clics, 3)],
    curiosite: [demi(n / TOTAL * 5), n === 0 ? 0 : n < 3 ? 1 : n < TOTAL ? 2 : 3],
    temps: [demi(Math.min(etat.secondes / 180, 1) * 5), etat.secondes < 30 ? 0 : etat.secondes < 90 ? 1 : etat.secondes < 180 ? 2 : 3],
  };
  const total = Object.values(notes).reduce((s, [v]) => s + v, 0);
  return { notes, total, verdict: CONFIG.audit.verdicts.find(([min]) => total >= min)[1] };
}
function afficherAudit() {
  const b = bilan(), min = Math.floor(etat.secondes / 60), s = etat.secondes % 60;
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
  const releves = {
    patience: pluriel(etat.fuites, "tentative"), obeissance: `${pluriel(etat.clics, "clic")} ${etat.clics > 1 ? "interdits" : "interdit"}`,
    curiosite: `${etat.secrets.size}/${TOTAL} secrets`, temps: min ? `${min} min ${s} s` : `${s} s`,
  };
  $("#matieres").innerHTML = Object.entries(CONFIG.audit.matieres).map(([id, [nom, avis]]) =>
    `<div class="matiere"><p><strong class="text-lg font-semibold">${nom}</strong> <span class="block text-sm">${releves[id]}</span></p><p class="note">${enFr(b.notes[id][0])} / 5</p><p class="avis">${dire(avis[b.notes[id][1]])}</p></div>`).join("");
  const verdict = etat.tamponne ? dire(b.verdict) : t("audit.attente");
  if ($("#verdict").textContent !== verdict) $("#verdict").textContent = verdict; // évite de répéter l'annonce aux lecteurs d'écran
  $("#moyenne").textContent = `${enFr(b.total)} / 20`;
}
const resume = () => { const b = bilan(); return `Note du visiteur : ${enFr(b.total)}/20\n` + Object.entries(CONFIG.audit.matieres).map(([id, [nom]]) => `${nom} : ${enFr(b.notes[id][0])}/5`).join("\n") + `\nAppréciation : ${b.verdict}`; };
let deliberation;
function deliberer() {
  return deliberation ||= (async () => {
    $("#deliberer").textContent = dire(CONFIG.textes["audit.charge"]);
    await pause(1100);
    etat.tamponne = true;
    trouver("audit"); afficherAudit();
    $("#moyenne").hidden = $("#copier").hidden = false;
    $("#moyenne").classList.add("pose");
    if (document.activeElement === $("#deliberer")) $("#copier").focus({ preventScroll: true });
    $("#deliberer").hidden = true;
    jouer(147);
  })();
}
$("#deliberer").textContent = t("audit.deliberer"); $("#copier").textContent = t("audit.copier");
$("#deliberer").onclick = deliberer;
$("#copier").onclick = async () => {
  const texte = `BULOT Studio, audit du visiteur\n${resume()}\n${etat.secrets.size}/${TOTAL} secrets trouvés sur victorbulot.fr`;
  try { await navigator.clipboard.writeText(texte); }
  catch {
    const z = el("textarea", "fixed top-0 opacity-0"); z.value = texte; document.body.append(z); z.select();
    const ok = document.execCommand("copy"); z.remove(); $("#copier").focus({ preventScroll: true });
    if (!ok) return avis("Copie refusée par le navigateur. Il a peut-être vu la note.");
  }
  $("#copier").textContent = t("audit.copie");
  setTimeout(() => { $("#copier").textContent = t("audit.copier"); }, 2200);
};

/* ===================== Démarrage ===================== */
etat.reel = memoire.lire("mode") === "reel";
afficherSon(); afficherTextes();
ligne(dire(T.bienvenue));
let tard = false;
function verifierHeure() {
  const m = ilEstTard();
  if (m === tard) return;
  tard = m;
  let refuse = false; try { refuse = heureForcee === null && sessionStorage.getItem("bulot.jour") === "1"; } catch {}
  if (m && !refuse) entrerNuit(); else if (!m && etat.nuit) quitterNuit();
}
verifierHeure();
document.fonts.ready.then(replacerFuyant);
setInterval(() => { if (document.hidden) return; etat.secondes++; afficherAudit(); verifierHeure(); }, 1000);
console.log("%c      /\\\n     /~~\\\n    /~~~~\\\n   (~~~~~~)\n    \\__(_)/   BULOT Studio\n\n%c" + CONFIG.console, "color:#b8962e;font-weight:bold;font-family:monospace", "font-size:13px");
