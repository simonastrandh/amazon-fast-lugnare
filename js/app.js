/* ---------- Hjälpare ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const produkt = (id) => PRODUKTER.find((p) => p.id === id);
const kr = (o) => (o / 100).toLocaleString(SIFFROR, { minimumFractionDigits: o % 100 ? 2 : 0, maximumFractionDigits: 2 }) + " kr";
const bild = (n) => `bilder/${n}.webp`;
const sida = document.body.dataset.sida;
const mobil = matchMedia("(max-width: 900px)");

const IKONER = {
  pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  sok: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  glob: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.5-4 3.5-6 7.5-6s7 2 7.5 6"/>',
  paket: '<path d="m12 3 8 4.3v9.4L12 21l-8-4.3V7.3L12 3Z"/><path d="m4 7.3 8 4.4 8-4.4M12 11.7V21"/>',
  vagn: '<path d="M2.5 4H5l2.5 11.5h11l2-8H5.8"/><circle cx="9" cy="19.5" r="1.25"/><circle cx="17" cy="19.5" r="1.25"/>',
  meny: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  ner: '<path d="m7 10 5 5 5-5"/>',
  hoger: '<path d="m10 7 5 5-5 5"/>',
  vanster: '<path d="m14 7-5 5 5 5"/>',
  hjarta: '<path d="M12 20s-8-4.8-8-10.6C4 6.8 6 5 8.2 5c1.6 0 3 .9 3.8 2.2C12.8 5.9 14.2 5 15.8 5 18 5 20 6.8 20 9.4 20 15.2 12 20 12 20Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  bock: '<path d="m5 12.5 5 5 9-10"/>',
  kryss: '<path d="m6.5 6.5 11 11m0-11-11 11"/>',
  sop: '<path d="M5 7h14M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7M10.5 10.5V16m3-5.5V16"/>',
  filter: '<path d="M4 8h7m6 0h3M4 16h3m6 0h7"/><circle cx="14" cy="8" r="2.5"/><circle cx="10" cy="16" r="2.5"/>',
  paus: '<path d="M9 6v12m6-12v12"/>',
  spela: '<path d="M8 5.5v13L18.5 12 8 5.5Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8V8"/>',
};
const ikon = (n, k = "") => `<svg class="ikon ${k}" viewBox="0 0 24 24" aria-hidden="true">${IKONER[n]}</svg>`;
const STJARNA = '<svg class="stjarna" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3-5.6-3.1-5.6 3.1L7.6 14 3 9.6l6.3-.8L12 3Z"/></svg>';

/* ---------- Sparat i webbläsaren ---------- */
const lager = {
  las(nyckel, annars) {
    try { return JSON.parse(localStorage.getItem(nyckel)) ?? annars; } catch { return annars; }
  },
  spara(nyckel, varde) {
    try { localStorage.setItem(nyckel, JSON.stringify(varde)); } catch { /* sidan fungerar ändå, men minns inget */ }
  },
};
const giltig = (rader) => (Array.isArray(rader) ? rader.filter((r) => r && produkt(r.id)) : []);
let vagn = giltig(lager.las("vagn", [{ id: "adaptrar", antal: 1, vald: true }, { id: "sidobord", antal: 1, vald: true }]));
let senare = giltig(lager.las("senare", []));
let gillade = lager.las("gillade", []);

const summa = (rader) => rader.reduce((s, r) => s + produkt(r.id).pris * r.antal, 0);
const antalIVagn = () => vagn.reduce((s, r) => s + r.antal, 0);

function uppdatera() {
  lager.spara("vagn", vagn);
  lager.spara("senare", senare);
  $$("[data-vagnantal]").forEach((e) => { e.textContent = antalIVagn(); });
  ritaPanel();
  if (sida === "kundvagn") ritaKundvagn();
}

function laggTill(id) {
  const rad = vagn.find((r) => r.id === id);
  if (rad) { rad.antal++; rad.vald = true; } else vagn.push({ id, antal: 1, vald: true });
  uppdatera();
}

function andra(id, steg) {
  const rad = vagn.find((r) => r.id === id);
  if (!rad) return;
  rad.antal = Math.max(1, rad.antal + steg);
  uppdatera();
}

function taBort(id) {
  const i = vagn.findIndex((r) => r.id === id);
  if (i < 0) return;
  const [rad] = vagn.splice(i, 1);
  uppdatera();
  meddela(t("Varan togs bort."), t("Ångra"), () => {
    if (!vagn.some((r) => r.id === id)) vagn.splice(i, 0, rad);
    uppdatera();
  });
}

/* ---------- Meddelande ---------- */
let klocka;
const m = document.createElement("div");
m.id = "meddelande";
m.setAttribute("role", "status");
document.body.append(m);

function meddela(text, knapp, gor) {
  // En öppen dialog täcker resten av sidan, så meddelandet flyttas in i den
  ($("dialog[open]") || document.body).append(m);
  m.innerHTML = `<span></span>${knapp ? "<button type='button'></button>" : ""}`;
  $("span", m).textContent = text;
  if (knapp) {
    $("button", m).textContent = knapp;
    $("button", m).onclick = () => { gor(); m.classList.remove("syns"); };
  }
  m.classList.add("syns");
  clearTimeout(klocka);
  klocka = setTimeout(() => m.classList.remove("syns"), knapp ? 7000 : 3500);
}

/* ---------- Sidhuvud, menyer och sidfot ---------- */
const lank = (text) => `<a href="#" data-demo>${text}</a>`;

function ritaRam() {
  const q = new URLSearchParams(location.search).get("q") || "";
  $("#huvud").innerHTML = `
    <a class="hoppa" href="#innehall">${t("Hoppa till innehållet")}</a>
    <div class="service">
      <a href="#" data-demo class="adress">${ikon("pin")}${t("Leverera till Stockholm 111 22")}</a>
      <nav aria-label="${t("Service")}">${lank(t("Kundservice"))}${lank(t("Sälj på Amazon"))}<span class="sprakval"><button type="button" aria-expanded="false" aria-controls="sprakmeny" aria-label="${t("Språk: Svenska")}">${ikon("glob")}${sprak.toUpperCase()}${ikon("ner", "liten")}</button>
        <span class="fall" id="sprakmeny" hidden>${SPRAK.map(([kod, namn]) => `<button type="button" lang="${kod}" data-sprak="${kod}" ${kod === sprak ? 'aria-current="true"' : ""}>${namn}${kod === sprak ? ikon("bock", "liten") : ""}</button>`).join("")}</span></span></nav>
    </div>
    <div class="huvudrad">
      <button class="rund bara-mobil" type="button" data-dialog="mobilmeny" aria-label="${t("Öppna menyn")}">${ikon("meny")}</button>
      <a class="logotyp" href="hem.html"><img src="bilder/logotyp.png" alt="${t("Amazon, till startsidan")}" width="94" height="30"></a>
      <form class="sokfalt" action="sok.html" role="search">
        <button class="kategorival" type="button" aria-expanded="false" aria-controls="kategorimeny">${t("Alla kategorier")}${ikon("ner", "liten")}</button>
        <input name="q" type="search" placeholder="${t("Sök på Amazon.se")}" aria-label="${t("Sök på Amazon.se")}" autocomplete="off">
        <button class="sokknapp" aria-label="${t("Sök")}">${ikon("sok")}</button>
        <div class="fall bred" id="kategorimeny" hidden>${MENY.map((g) => `<div><h2>${g.rubrik}</h2>${g.val.map((v) => lank(v)).join("")}</div>`).join("")}</div>
      </form>
      <div class="konto">
        <button class="navknapp" type="button" aria-expanded="false" aria-controls="kontomeny" aria-label="${t("Konto")}">${ikon("person")}<span class="bara-dator"><small>${t("Hej, Anna")}</small><b>${t("Konto")}</b></span>${ikon("ner", "liten bara-dator")}</button>
        <div class="fall" id="kontomeny" hidden>${KONTO.map((v) => lank(v)).join("")}</div>
      </div>
      <a class="navknapp bara-dator" href="#" data-demo>${ikon("paket")}<b>${t("Beställningar")}</b></a>
      <button class="navknapp" type="button" data-dialog="vagnpanel" aria-label="${t("Öppna kundvagnen")}">${ikon("vagn")}<b class="bara-dator">${t("Kundvagn")}</b><span class="antal" data-vagnantal></span></button>
    </div>`;
  $(".sokfalt input").value = q;

  document.body.insertAdjacentHTML("beforeend", `
    <dialog class="panel vanster" id="mobilmeny" aria-label="${t("Meny")}">
      <div class="paneltopp"><h2>${t("Hej, Anna")}</h2><button class="rund" type="button" data-stang aria-label="${t("Stäng menyn")}">${ikon("kryss")}</button></div>
      <div class="panelinnehall menylista">
        ${MENY.map((g, i) => `<details ${i ? "" : "open"}><summary>${g.rubrik}${ikon("ner")}</summary>${g.val.map((v) => lank(v)).join("")}</details>`).join("")}
        <details><summary>${t("Konto")}${ikon("ner")}</summary>${KONTO.map((v) => lank(v)).join("")}</details>
        <div class="menyservice">${lank(t("Kundservice"))}${lank(t("Sälj på Amazon"))}<div class="mobilsprak" role="group" aria-label="${t("Språk")}">${SPRAK.map(([kod, namn]) => `<button type="button" lang="${kod}" data-sprak="${kod}" aria-pressed="${kod === sprak}">${namn}</button>`).join("")}</div></div>
      </div>
    </dialog>
    <dialog class="panel hoger" id="vagnpanel" aria-label="${t("Kundvagn")}"></dialog>`);

  $("#fot").innerHTML = `<p><strong>${t("Designkoncept.")}</strong> ${t("Det här är ett övningsprojekt och inte Amazons riktiga webbplats. Inget går att köpa här.")}</p>`;
}

function ritaPanel() {
  const p = $("#vagnpanel");
  const amazon = summa(vagn.filter((r) => produkt(r.id).frakt));
  const fokus = document.activeElement?.dataset?.nyckel;
  p.innerHTML = `
    <div class="paneltopp"><h2>${t("Kundvagn")}</h2><button class="rund" type="button" data-stang aria-label="${t("Stäng kundvagnen")}">${ikon("kryss")}</button></div>
    <div class="panelinnehall">${vagn.length ? vagn.map((r) => {
      const v = produkt(r.id);
      return `<article class="panelvara"><img src="${bild(v.id)}" alt="" width="112" height="112">
        <div class="varutext"><h3>${v.kort || v.namn}</h3><b>${kr(v.pris)}</b>${antalsval(r, "p")}</div>${soptunna(v, "p")}</article>`;
    }).join("") : `<p class="tomt">${t("Kundvagnen är tom.")}</p>`}</div>
    ${vagn.length ? `<div class="panelfot">
      <div class="fraktruta"><b>${amazon >= FRI_FRAKT ? t("Du har gratis leverans från Amazon") : t("{0} kvar till gratis leverans", kr(FRI_FRAKT - amazon))}</b><p>${t("Gäller varor som skickas av Amazon.")}</p></div>
      <div class="rad"><span>${t("Delsumma")}</span><strong>${kr(summa(vagn))}</strong></div>
      <a class="kop" href="kundvagn.html">${t("Gå till kundvagnen")}</a></div>` : ""}`;
  if (!m.isConnected) p.append(m); // panelen ritades om medan meddelandet låg i den
  if (fokus) $(`[data-nyckel="${fokus}"]`)?.focus();
}

const antalsval = (r, plats) => {
  const n = produkt(r.id).namn;
  return `<div class="antalsval" role="group" aria-label="${t("Antal, {0}", n)}">
    <button type="button" data-minska="${r.id}" data-nyckel="${plats}-minska-${r.id}" aria-label="${t("Minska antalet")}" ${r.antal < 2 ? "disabled" : ""}>${ikon("minus")}</button>
    <output>${r.antal}</output>
    <button type="button" data-oka="${r.id}" data-nyckel="${plats}-oka-${r.id}" aria-label="${t("Öka antalet")}">${ikon("plus")}</button></div>`;
};
const soptunna = (v) => `<button class="soptunna" type="button" data-tabort="${v.id}" aria-label="${t("Ta bort {0}", v.namn)}">${ikon("sop")}</button>`;

/* ---------- Startsidan ---------- */
const litetKort = (id) => {
  const v = produkt(id);
  return `<a class="kort" href="#" data-demo="${t("Produktsidan är inte byggd än.")}"><img class="ruta b-${v.id}" src="${bild(v.id)}" alt="" loading="lazy">
    <span class="kortnamn">${v.kort || v.namn}</span><strong>${kr(v.pris)}</strong><small>${v.lev}</small></a>`;
};
const radsektion = (rubrik, innehall, klass = "") => `
  <section class="sektion ${klass}"><header><h2>${rubrik}</h2><a class="understruken" href="sok.html">${t("Visa fler")}</a></header>
  <div class="bladder"><button class="pil bak" type="button" aria-label="${t("Föregående")}" hidden>${ikon("vanster")}</button>
  <div class="spar">${innehall}</div>
  <button class="pil fram" type="button" aria-label="${t("Visa nästa")}" hidden>${ikon("hoger")}</button></div></section>`;

function ritaStart() {
  $("#innehall").innerHTML = `
    <section class="${t("karusell")}" aria-roledescription="${t("karusell")}" aria-label="${t("Aktuellt")}">
      <div class="karusellfonster"><div class="karusellspar">${KARUSELL.map((k, i) => `
        <article class="motiv ${k.farg}" aria-label="${t("{0} av {1}", i + 1, KARUSELL.length)}">
          <div><h2>${k.rubrik}</h2>${k.under ? `<p>${k.under}</p>` : ""}<a class="heroknapp" href="sok.html">${k.knapp}</a></div>
          <img src="bilder/karusell-${k.bild}.webp" alt="" width="1080" height="720" ${i ? 'loading="lazy"' : ""}>
        </article>`).join("")}</div></div>
      <div class="kontroller">
        <button type="button" data-steg="-1" aria-label="${t("Föregående bild")}">${ikon("vanster")}</button>
        ${KARUSELL.map((k, i) => `<button class="punkt" type="button" data-till="${i}" aria-label="${k.namn}"></button>`).join("")}
        <button type="button" data-steg="1" aria-label="${t("Nästa bild")}">${ikon("hoger")}</button>
        <button type="button" id="spela"></button>
      </div>
    </section>
    <div class="yta">
      ${RADER.map((r) => radsektion(r.rubrik, r.ids.map(litetKort).join(""))).join("")}
      ${radsektion(t("Upptäck våra temabutiker"), TEMAN.map((namn, i) => `<a class="tema" href="#" data-demo><img src="bilder/tema-${i + 1}.webp" alt="" width="112" height="112" loading="lazy"><span>${namn}</span></a>`).join(""), "teman")}
      <div class="idekort">${KORT.map((k) => `<section class="idekortet ${k.farg}"><h2>${k.rubrik}</h2>
        <div class="fyra">${k.rutor.map(([b, text]) => `<a href="#" data-demo><span class="fargruta"><img src="${bild(b)}" alt="" loading="lazy"></span>${text}</a>`).join("")}</div>
        <a class="understruken" href="#" data-demo>${t("Visa alla")}<span class="dold"> ${t("i {0}", k.rubrik)}</span></a></section>`).join("")}</div>
    </div>`;
  startaKarusell();
  $$(".bladder").forEach(startaBladder);
}

function startaKarusell() {
  const spar = $(".karusellspar"), motiv = $$(".motiv"), n = motiv.length, knapp = $("#spela");
  // En kopia av första motivet sist gör att karusellen kan fortsätta framåt i stället för att spola tillbaka
  const kopia = motiv[0].cloneNode(true);
  kopia.inert = true;
  kopia.setAttribute("aria-hidden", "true");
  spar.append(kopia);

  let nu = 0, timer, spelar = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const visa = (i, mjukt = true) => {
    nu = i;
    spar.style.transition = mjukt ? "" : "none";
    spar.style.transform = `translateX(${-100 * i}%)`;
    const aktiv = i % n;
    motiv.forEach((m, j) => { m.inert = j !== aktiv; });
    $$(".punkt").forEach((p, j) => (j === aktiv ? p.setAttribute("aria-current", "true") : p.removeAttribute("aria-current")));
  };
  const fram = () => {
    if (nu >= n) { visa(0, false); spar.getBoundingClientRect(); }
    visa(nu + 1);
  };
  const bak = () => {
    if (nu % n === 0) { visa(n, false); spar.getBoundingClientRect(); }
    visa(nu - 1);
  };
  const ladda = () => {
    clearInterval(timer);
    if (spelar) timer = setInterval(fram, 7000);
    knapp.innerHTML = ikon(spelar ? "paus" : "spela");
    knapp.setAttribute("aria-label", spelar ? t("Pausa bildspelet") : t("Spela bildspelet"));
  };
  const stanna = () => { spelar = false; ladda(); };

  knapp.onclick = () => { spelar = !spelar; ladda(); };
  $$("[data-steg]").forEach((k) => { k.onclick = () => { stanna(); k.dataset.steg > 0 ? fram() : bak(); }; });
  $$("[data-till]").forEach((k) => { k.onclick = () => { stanna(); visa(+k.dataset.till); }; });

  let x0 = null;
  const fonster = $(".karusellfonster");
  fonster.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  fonster.addEventListener("touchend", (e) => {
    const d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 45) { stanna(); d < 0 ? fram() : bak(); }
  });
  document.addEventListener("visibilitychange", () => (document.hidden ? clearInterval(timer) : ladda()));
  visa(0, false);
  ladda();
}

function startaBladder(b) {
  const spar = $(".spar", b), bak = $(".bak", b), fram = $(".fram", b);
  const kolla = () => {
    bak.hidden = spar.scrollLeft < 8;
    fram.hidden = spar.scrollLeft + spar.clientWidth > spar.scrollWidth - 8;
  };
  const ga = (h) => spar.scrollBy({ left: h * spar.clientWidth * 0.9, behavior: "smooth" });
  bak.onclick = () => ga(-1);
  fram.onclick = () => ga(1);
  spar.addEventListener("scroll", kolla, { passive: true });
  new ResizeObserver(kolla).observe(spar);
}

/* ---------- Sökresultat ---------- */
const filter = { frakt: false, betyg: false, avd: new Set(), marke: new Set() };
let oppna = { frakt: true, avd: false, betyg: false, marke: true };
let sortering = "utvalda";

function ritaSok() {
  const q = (new URLSearchParams(location.search).get("q") || "").trim();
  const ord = q.toLowerCase().split(/\s+/).filter(Boolean);
  const bas = PRODUKTER.filter((p) => !p.annons && ord.every((o) => p.allt.toLowerCase().replaceAll("‑", "-").includes(o)));
  const annons = PRODUKTER.find((p) => p.annons);
  const rubrik = q ? q[0].toUpperCase() + q.slice(1) : t("Alla produkter");
  document.title = `${rubrik} – ${t("designkoncept")}`;

  $("#innehall").innerHTML = `<div class="yta sok">
    <header class="sokhuvud"><div><h1></h1><p><span id="traffar" role="status"></span> <a class="understruken" href="#" data-demo="${t("Sponsrade varor är alltid märkta. Övriga sorteras efter hur väl de matchar din sökning.")}">${t("Lär dig mer om dessa resultat")}</a></p></div>
      <label class="sortera"><span>${t("Sortera efter:")}</span><select id="sortera"><option value="utvalda">${t("Utvalda")}</option><option value="lagst">${t("Lägsta pris")}</option><option value="hogst">${t("Högsta pris")}</option><option value="betyg">${t("Högsta betyg")}</option></select></label></header>
    <div class="soklayout">
      <div class="verktyg"><button class="pillerknapp" type="button" id="filterknapp" aria-controls="filter"></button><div id="valda"></div></div>
      <aside id="filter" aria-label="${t("Filter")}"></aside>
      <div id="resultat"></div>
    </div></div>
    <dialog class="panel vanster" id="filterpanel" aria-label="${t("Filter")}"><div class="paneltopp"><h2>${t("Filter")}</h2><button class="rund" type="button" data-stang aria-label="${t("Stäng filter")}">${ikon("kryss")}</button></div>
      <div class="panelinnehall" id="filterplats"></div><div class="panelfot tva"><button class="kantknapp" type="button" data-rensa>${t("Rensa filter")}</button><button class="morkknapp" type="button" data-stang>${t("Visa resultat")}</button></div></dialog>`;
  $("h1").textContent = rubrik;

  const layout = $(".soklayout"), f = $("#filter"), panel = $("#filterpanel");
  if (lager.las("doljfilter", false)) layout.classList.add("dolda");

  const antalValda = () => +filter.frakt + +filter.betyg + filter.avd.size + filter.marke.size;
  const ruta = (typ, varde, text) => `<label class="kryss"><input type="checkbox" data-typ="${typ}" value="${varde}" ${typ === "frakt" || typ === "betyg" ? (filter[typ] ? "checked" : "") : filter[typ].has(varde) ? "checked" : ""}><span>${text}</span></label>`;
  const grupp = (typ, titel, innehall) => `<details data-grupp="${typ}" ${oppna[typ] ? "open" : ""}><summary>${titel}${ikon("ner")}</summary>${innehall}</details>`;
  const unika = (falt) => [...new Set(bas.map((p) => p[falt]).filter(Boolean))].sort((a, b) => a.localeCompare(b, sprak));

  function ritaFilter() {
    const marken = unika("marke"), avd = unika("avd");
    f.innerHTML = grupp("frakt", t("Fri frakt"), ruta("frakt", "1", t("Gratis leverans från Amazon")))
      + (avd.length ? grupp("avd", t("Avdelning"), avd.map((a) => ruta("avd", a, a)).join("")) : "")
      + grupp("betyg", t("Kundomdömen"), ruta("betyg", "1", t("4 stjärnor och uppåt")))
      + (marken.length ? grupp("marke", t("Märken"), marken.map((m) => ruta("marke", m, m)).join("")) : "");
    $$("details", f).forEach((d) => { d.ontoggle = () => { oppna[d.dataset.grupp] = d.open; }; });
  }

  function ritaResultat() {
    let lista = bas.filter((p) => (!filter.frakt || p.frakt) && (!filter.betyg || p.betyg >= 4) && (!filter.avd.size || filter.avd.has(p.avd)) && (!filter.marke.size || filter.marke.has(p.marke)));
    if (q) lista = [...lista].sort((a, b) => (b.betyg ? 1 : 0) - (a.betyg ? 1 : 0));
    if (sortering === "lagst") lista = [...lista].sort((a, b) => a.pris - b.pris);
    if (sortering === "hogst") lista = [...lista].sort((a, b) => b.pris - a.pris);
    if (sortering === "betyg") lista = [...lista].sort((a, b) => (b.betyg || 0) - (a.betyg || 0));

    $("#traffar").textContent = t("{0} resultat", lista.length);
    const kort = lista.map(resultatkort);
    const perRad = mobil.matches ? 3 : layout.classList.contains("dolda") ? 4 : 3;
    if (ord.some((o) => "mobilladdare elektronik phone charger chargers electronics".includes(o)) && lista.length) kort.splice(Math.min(perRad, kort.length), 0, annonskort(annons));
    $("#resultat").innerHTML = lista.length ? `<div class="galler">${kort.join("")}</div>`
      : `<div class="tomt"><h2>${t("Inga träffar")}</h2><p>${bas.length ? t("Prova att ta bort något filter.") : t("Prova ett annat ord, till exempel mobilladdare, hörlurar eller kamera.")}</p></div>`;

    const etikett = (typ, v, text) => `<button class="etikett" type="button" data-bort="${typ}" data-varde="${v}" aria-label="${t("Ta bort filtret {0}", text)}">${text}${ikon("kryss", "liten")}</button>`;
    $("#valda").innerHTML = (filter.frakt ? etikett("frakt", "", t("Gratis leverans från Amazon")) : "") + (filter.betyg ? etikett("betyg", "", t("4 stjärnor och uppåt")) : "")
      + [...filter.avd].map((a) => etikett("avd", a, a)).join("") + [...filter.marke].map((m) => etikett("marke", m, m)).join("")
      + (antalValda() ? `<button class="textknapp" type="button" data-rensa>${t("Rensa filter")}</button>` : "");
    ritaFilterknapp();
  }

  function ritaFilterknapp() {
    const n = antalValda() ? ` (${antalValda()})` : "", dolda = layout.classList.contains("dolda");
    const k = $("#filterknapp");
    k.innerHTML = `${ikon("filter")}${mobil.matches ? t("Filter") : dolda ? t("Visa filter") : t("Dölj filter")}${n}`;
    mobil.matches ? k.removeAttribute("aria-expanded") : k.setAttribute("aria-expanded", String(!dolda));
  }

  // Samma filter används i kolumnen på datorn och i panelen på mobilen
  const placera = () => {
    if (mobil.matches) $("#filterplats").append(f);
    else { if (panel.open) panel.close(); $(".verktyg").after(f); }
    ritaResultat();
  };

  $("#filterknapp").onclick = () => {
    if (mobil.matches) return panel.showModal();
    layout.classList.toggle("dolda");
    lager.spara("doljfilter", layout.classList.contains("dolda"));
    ritaResultat();
  };
  $("#sortera").onchange = (e) => { sortering = e.target.value; ritaResultat(); };
  f.addEventListener("change", (e) => {
    const { typ } = e.target.dataset, v = e.target.value;
    if (typ === "frakt" || typ === "betyg") filter[typ] = e.target.checked;
    else e.target.checked ? filter[typ].add(v) : filter[typ].delete(v);
    ritaResultat();
  });
  $("#innehall").addEventListener("click", (e) => {
    const bort = e.target.closest("[data-bort]"), rensa = e.target.closest("[data-rensa]");
    if (bort) { const typ = bort.dataset.bort; typ === "frakt" || typ === "betyg" ? (filter[typ] = false) : filter[typ].delete(bort.dataset.varde); }
    if (rensa) { filter.frakt = filter.betyg = false; filter.avd.clear(); filter.marke.clear(); }
    if (bort || rensa) { ritaFilter(); ritaResultat(); if (!panel.open) $("#filterknapp").focus(); }
  });
  mobil.addEventListener("change", placera);
  ritaFilter();
  placera();
}

const betyg = (p) => (p.betyg ? `<span class="betyg">${STJARNA}<span class="dold">${t("Betyg")} </span>${p.betyg.toLocaleString(SIFFROR, { minimumFractionDigits: 1 })} (${p.antal})</span>` : "");
const kopknapp = (p) => `<button class="lagg" type="button" data-lagg="${p.id}" aria-label="${t("Lägg {0} i kundvagnen", p.namn)}" title="${t("Lägg till i kundvagn")}">${ikon("plus")}</button>`;
const hjarta = (p) => `<button class="hjarta" type="button" data-gilla="${p.id}" aria-pressed="${gillade.includes(p.id)}" aria-label="${t("Spara {0} i listan", p.namn)}">${ikon("hjarta")}</button>`;
const levtext = (p) => (p.frakt ? (p.pris >= FRI_FRAKT ? p.gratisLev : t("{0}, gratis från 349 kr", p.lev)) : p.lev);
const resultatkort = (p) => `<article class="resultat"><div class="bildyta"><img class="b-${p.id}" src="${bild(p.id)}" alt="" loading="lazy"></div>${hjarta(p)}
  <div class="resultattext">${p.sponsrad ? sponsrad() : ""}<h2>${p.namn}</h2>${betyg(p)}<strong>${kr(p.pris)}</strong><small>${levtext(p)}</small></div>${kopknapp(p)}</article>`;
const sponsrad = () => `<p class="sponsrad">${t("Sponsrad")} <button type="button" data-demo="${t("Säljaren har betalat för att visas här.")}" aria-label="${t("Varför visas annonsen?")}">${ikon("info")}</button></p>`;
const annonskort = (p) => `<article class="annons">${sponsrad()}
  <img src="${bild(p.id)}" alt="" loading="lazy"><div class="resultattext"><h2>${p.namn}</h2>${betyg(p)}<strong>${kr(p.pris)}</strong><small>${p.lev}</small></div>${kopknapp(p)}</article>`;

/* ---------- Kundvagnssidan ---------- */
let present = false;

function ritaKundvagn() {
  const fokus = document.activeElement?.dataset?.nyckel;
  const valda = vagn.filter((r) => r.vald), antal = valda.reduce((s, r) => s + r.antal, 0);
  const amazon = summa(valda.filter((r) => produkt(r.id).frakt));
  const grupper = Object.keys(SALJARE).map((s) => [s, vagn.filter((r) => (produkt(r.id).saljare || "amazon") === s)]).filter(([, r]) => r.length);
  const allaValda = vagn.length && vagn.every((r) => r.vald);

  const vara = (r) => {
    const v = produkt(r.id);
    return `<article class="vagnvara"><input type="checkbox" data-valj="${v.id}" data-nyckel="valj-${v.id}" aria-label="${t("Ta med {0} till kassan", v.namn)}" ${r.vald ? "checked" : ""}>
      <img src="${bild(v.id)}" alt="" width="144" height="144">
      <div class="varutext"><h3>${v.namn}</h3><strong>${kr(v.pris)}</strong><small>${v.detaljer}</small>
        <div class="val">${antalsval(r, "s")}<span><button class="textknapp" type="button" data-senare="${v.id}">${t("Spara till senare")}</button><button class="textknapp" type="button" data-demo="${t("Delning ingår inte i prototypen.")}">${t("Dela")}</button></span></div></div>
      ${soptunna(v)}</article>`;
  };
  const matare = () => {
    const klar = amazon >= FRI_FRAKT, del = Math.min(100, (amazon / FRI_FRAKT) * 100);
    return `<div class="fraktruta"><b>${klar ? t("Du har gratis leverans") : t("{0} kvar till gratis leverans", kr(FRI_FRAKT - amazon))}</b>
      <div class="matare" role="progressbar" aria-label="${t("Varor från Amazon mot gränsen för gratis leverans")}" aria-valuenow="${Math.round(del)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${del}%"></span></div>
      <p>${klar ? "" : `${t("Du har varor för {0} av 349 kr.", kr(amazon))} `}${t("Bara varor som skickas av Amazon räknas.")}</p>
      <p><a class="understruken" href="#" data-demo>${t("Visa information")}</a> <a class="understruken" href="#" data-demo>${t("Prova Prime gratis i 30 dagar")}</a></p></div>`;
  };

  $("#innehall").innerHTML = `<div class="yta kundvagn"><div class="vagnlayout"><div class="varor">
      <header class="vagnhuvud"><h1>${t("Kundvagn")}</h1>${vagn.length ? `<button class="textknapp" type="button" data-alla data-nyckel="alla">${allaValda ? t("Avmarkera alla") : t("Markera alla")}</button>` : ""}</header>
      ${grupper.map(([s, r]) => `<section class="grupp"><header><h2>${s === "amazon" && amazon >= FRI_FRAKT ? t("Gratis leverans lör 2 jan") : SALJARE[s].rubrik}</h2><small>${SALJARE[s].namn}</small></header>${r.map(vara).join("")}${s === "amazon" ? matare() : ""}</section>`).join("")
        || `<div class="grupp tomt"><h2>${t("Kundvagnen är tom")}</h2><p>${t("Varor du lägger till visas här.")}</p><a class="morkknapp" href="hem.html">${t("Till startsidan")}</a></div>`}
      ${senare.length ? `<section class="grupp"><h2>${t("Sparat till senare")}</h2>${senare.map((r) => { const v = produkt(r.id); return `<article class="sparad"><img src="${bild(v.id)}" alt="" width="72" height="72"><div><h3>${v.namn}</h3><b>${kr(v.pris)}</b></div><button class="textknapp" type="button" data-tillbaka="${v.id}">${t("Flytta till kundvagnen")}</button></article>`; }).join("")}</section>` : ""}
      ${vagn.length ? `<p class="finstilt">${t("Priser och tillgång kan ändras. Kundvagnen visar alltid det senaste priset.")}</p>` : ""}</div>
    ${vagn.length ? `<aside class="summering"><h2>${t("Din beställning")}</h2>
      <div class="rad"><span>${t(antal === 1 ? "{0} vara" : "{0} varor", antal)}</span><span>${kr(summa(valda))}</span></div>
      <div class="rad"><span>${t("Leverans")}</span><span>${t("Räknas ut i kassan")}</span></div>
      <div class="rad delsumma"><b>${t("Delsumma")}</b><strong>${kr(summa(valda))}</strong></div>
      <label class="kryss"><input type="checkbox" data-present data-nyckel="present" ${present ? "checked" : ""}><span>${t("Beställningen innehåller en present")}</span></label>
      <button class="kop" type="button" data-kassa ${antal ? "" : "disabled"}>${t("Gå till kassan")}</button><small>${t("Presentkort och kampanjkoder anger du i kassan.")}</small></aside>` : ""}</div>
    ${radsektion(t("Andra köpte också"), ["m33", "m125", "m682", "vagg-kabel"].map(litetKort).join(""), "extra")}</div>
    ${vagn.length ? `<div class="kassarad"><span><small>${t("Delsumma")}</small><strong>${kr(summa(valda))}</strong></span><button class="kop" type="button" data-kassa ${antal ? "" : "disabled"}>${t("Gå till kassan")}</button></div>` : ""}`;
  $$(".bladder").forEach(startaBladder);
  if (fokus && !$("dialog[open]")) $(`#innehall [data-nyckel="${fokus}"]`)?.focus();
}

/* ---------- Klick på hela sidan ---------- */
function stangFall(utom) {
  $$(".fall:not([hidden])").forEach((f) => {
    if (f === utom) return;
    f.hidden = true;
    $(`[aria-controls="${f.id}"]`).setAttribute("aria-expanded", "false");
  });
}

document.addEventListener("click", (e) => {
  const mal = e.target, hitta = (s) => mal.closest(s);
  let k;
  if (mal.matches("dialog")) return mal.close(); // klick utanför panelen
  if ((k = hitta("[data-dialog]"))) return $("#" + k.dataset.dialog).showModal();
  if ((k = hitta("[data-sprak]"))) return bytSprak(k.dataset.sprak);
  if ((k = hitta("[data-stang]"))) return k.closest("dialog").close();
  if ((k = hitta("[aria-controls=kategorimeny], [aria-controls=kontomeny], [aria-controls=sprakmeny]"))) {
    const f = $("#" + k.getAttribute("aria-controls"));
    stangFall(f);
    f.hidden = !f.hidden;
    return k.setAttribute("aria-expanded", String(!f.hidden));
  }
  if (!hitta(".fall")) stangFall();
  if ((k = hitta("[data-demo]"))) { e.preventDefault(); return meddela(k.dataset.demo || t("Den här sidan ingår inte i prototypen.")); }
  if ((k = hitta("[data-lagg]"))) {
    laggTill(k.dataset.lagg);
    k.classList.add("tillagd");
    k.innerHTML = ikon("bock");
    setTimeout(() => { k.classList.remove("tillagd"); k.innerHTML = ikon("plus"); }, 1600);
    return meddela(t("Tillagd i kundvagnen."), t("Visa kundvagn"), () => $("#vagnpanel").showModal());
  }
  if ((k = hitta("[data-gilla]"))) {
    const id = k.dataset.gilla, pa = !gillade.includes(id);
    gillade = pa ? [...gillade, id] : gillade.filter((g) => g !== id);
    lager.spara("gillade", gillade);
    k.setAttribute("aria-pressed", String(pa));
    return meddela(pa ? t("Sparad i din lista.") : t("Borttagen från din lista."));
  }
  if ((k = hitta("[data-minska]"))) return andra(k.dataset.minska, -1);
  if ((k = hitta("[data-oka]"))) return andra(k.dataset.oka, 1);
  if ((k = hitta("[data-tabort]"))) return taBort(k.dataset.tabort);
  if ((k = hitta("[data-senare]"))) {
    const i = vagn.findIndex((r) => r.id === k.dataset.senare);
    senare.push(...vagn.splice(i, 1));
    uppdatera();
    return meddela(t("Sparad till senare."));
  }
  if ((k = hitta("[data-tillbaka]"))) {
    const i = senare.findIndex((r) => r.id === k.dataset.tillbaka), [rad] = senare.splice(i, 1), finns = vagn.find((r) => r.id === rad.id);
    finns ? (finns.antal += rad.antal) : vagn.push({ ...rad, vald: true });
    return uppdatera();
  }
  if (hitta("[data-alla]")) { const pa = !vagn.every((r) => r.vald); vagn.forEach((r) => { r.vald = pa; }); return uppdatera(); }
  if (hitta("[data-kassa]")) meddela(t("Kassan är inte byggd än. Det här är ett designkoncept och inget går att köpa."));
});
document.addEventListener("change", (e) => {
  if (e.target.dataset.valj) { vagn.find((r) => r.id === e.target.dataset.valj).vald = e.target.checked; uppdatera(); }
  if ("present" in e.target.dataset) present = e.target.checked;
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const oppen = $(".fall:not([hidden])");
  if (oppen) { stangFall(); $(`[aria-controls="${oppen.id}"]`).focus(); }
});

/* ---------- Navigationsbaren följer med ----------
   Neråt: bara raden med sökfältet är kvar. Uppåt: raderna runt den kommer tillbaka. */
function startaNavigering() {
  const huvud = $("#huvud");
  let forra = scrollY;
  const mat = () => {
    // Allt ovanför sökraden åker ut ur bild när man skrollar ner
    const dolj = mobil.matches ? $(".sokfalt").offsetTop - 8 : $(".service").offsetHeight;
    huvud.style.setProperty("--dolj", `${dolj}px`);
  };
  addEventListener("scroll", () => {
    const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight)); // utan studs i Safari
    const d = y - forra;
    if (y < 8) huvud.classList.remove("hopfalld");
    else if (Math.abs(d) < 6) return;
    else huvud.classList.toggle("hopfalld", d > 0 && y > 60);
    if (huvud.classList.contains("hopfalld") && !$("#sprakmeny").hidden) stangFall();
    forra = y;
  }, { passive: true });
  huvud.addEventListener("focusin", (e) => { if (!e.target.closest(".sokfalt")) huvud.classList.remove("hopfalld"); });
  new ResizeObserver(mat).observe(huvud);
  mat();
}

/* ---------- Start ---------- */
if (sida !== "sok") document.title = `${t(sida === "start" ? t("Startsida") : "Kundvagn")} – ${t("designkoncept")}`;
ritaRam();
startaNavigering();
if (sida === "start") ritaStart();
if (sida === "sok") ritaSok();
uppdatera();
