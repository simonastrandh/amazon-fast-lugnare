// Prototypmenyn runt sidan. Den hör inte till webbplatsen: tar du bort mappen
// prototyp och index.html fungerar hem.html, sok.html och kundvagn.html som vanligt.

const KOD = "https://github.com/simonastrandh/amazon-fast-lugnare"; // Lämna tomt för att dölja länken.

const TEXT = {
  sv: {
    prototyp: "Prototyp", rubrik: "Amazon, fast lugnare", ingress: "Ett designkoncept med samma funktioner men mindre brus.",
    sidor: "Sidor", sprak: "Språk", hel: "Visa i helskärm", visa: "Visa menyn", battre: "Det här är förbättrat", fraga: "Vad är förbättrat?", kod: "Koden på GitHub",
    fot: "Fristående koncept, inte kopplat till Amazon. Den här menyn är inte en del av sidan.",
    start: ["Hem", [["En sak i taget", "Ett stort motiv i stället för ett femtontal rutor som tävlar om blicken."], ["Lugna produktrader", "Neutral bakgrund gör att produkterna står för färgen."], ["Samlad meny", "Två fulla menyrader och en annons blev en enkel rad med sök i mitten."]]],
    sok: ["Produkter", [["Lättare att jämföra", "Varje kort visar bild, namn, betyg, pris och leverans. Resten finns på varans sida."], ["Filter som går att dölja", "Kolumnen fälls in, så att produkterna får hela bredden."], ["Annonsen är tydlig", "Sponsrade varor är alltid märkta."]]],
    kundvagn: ["Kundvagn", [["Grupperat efter säljare", "Nu syns vilka varor som räknas mot gratis leverans."], ["En enda gul knapp", "Vägen till kassan är tydlig, utan reklam bredvid."], ["Tydligare knappar", "Minus minskar antalet och soptunnan tar bort varan."]]],
  },
  en: {
    prototyp: "Prototype", rubrik: "Amazon, but calmer", ingress: "A design concept with the same features but less noise.",
    sidor: "Pages", sprak: "Language", hel: "View full size", visa: "Show menu", battre: "What has improved", fraga: "What's improved?", kod: "Code on GitHub",
    fot: "Independent concept, not affiliated with Amazon. This menu is not part of the site.",
    start: ["Home", [["One thing at a time", "One large image instead of some fifteen tiles competing for attention."], ["Calm product rows", "Neutral backgrounds let the products bring the colour."], ["One simple menu", "Two crowded menu rows and an ad became one row with search in the middle."]]],
    sok: ["Products", [["Easier to compare", "Each card shows image, name, rating, price and delivery. The rest is on the item's page."], ["Filters you can hide", "The column folds away, giving the products the full width."], ["Ads are clear", "Sponsored items are always labelled."]]],
    kundvagn: ["Cart", [["Grouped by seller", "Now you can see which items count towards free delivery."], ["A single yellow button", "The way to checkout is clear, with no ads beside it."], ["Clearer buttons", "Minus lowers the quantity and the bin removes the item."]]],
  },
};
const ADRESS = { start: "hem.html", sok: "sok.html", kundvagn: "kundvagn.html" };
const IKON = {
  start: '<path d="m4 11 8-7 8 7v9H4v-9Z"/><path d="M10 20v-6h4v6"/>',
  sok: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  kundvagn: '<path d="M2.5 4H5l2.5 11.5h11l2-8H5.8"/><circle cx="9" cy="19.5" r="1.25"/><circle cx="17" cy="19.5" r="1.25"/>',
  hel: '<path d="M14 5h5v5M19 5l-6 6M10 19H5v-5M5 19l6-6"/>',
  meny: '<path d="M4 5h16v14H4zM10 5v14"/>',
  ner: '<path d="m7 10 5 5 5-5"/>',
};
const ikon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[n]}</svg>`;

const meny = document.querySelector("#meny"), ram = document.querySelector("#ram"), visa = document.querySelector("#visa");
let sida = Object.hasOwn(ADRESS, location.hash.slice(1)) ? location.hash.slice(1) : "start";
let sprak = "sv", oppen = false;

function rita() {
  const x = TEXT[sprak], fokus = document.activeElement?.dataset?.nyckel;
  document.documentElement.lang = sprak;
  document.body.dataset.sida = sida;
  document.title = `${x.rubrik} – ${x.prototyp.toLowerCase()}`;
  meny.innerHTML = `
    <div class="intro"><p class="gron">${x.prototyp}</p><h1>${x.rubrik}</h1><p>${x.ingress}</p></div>
    <div class="sprak" role="group" aria-label="${x.sprak}">
      ${[["sv", "Svenska"], ["en", "English"]].map(([k, n]) => `<button type="button" lang="${k}" data-sprak="${k}" data-nyckel="${k}" aria-label="${n}" aria-pressed="${k === sprak}"><span class="lang">${n}</span><span class="kort">${k.toUpperCase()}</span></button>`).join("")}</div>
    <nav aria-label="${x.sidor}">${Object.keys(ADRESS).map((s) => `<button type="button" data-sida="${s}" data-nyckel="${s}" ${s === sida ? 'aria-current="page"' : ""}>${ikon(s)}${x[s][0]}</button>`).join("")}</nav>
    <button class="hel" type="button" data-hel data-nyckel="hel" aria-label="${x.hel}">${ikon("hel")}<span>${x.hel}</span></button>
    <button class="fraga" type="button" data-fraga data-nyckel="fraga" aria-expanded="${oppen}" aria-controls="battre">${x.fraga}${ikon("ner")}</button>
    <section id="battre" class="${oppen ? "oppen" : ""}"><h2 class="gron">${x.battre}</h2>${x[sida][1].map(([r, t]) => `<h3>${r}</h3><p>${t}</p>`).join("")}</section>
    <footer>${KOD ? `<a href="${KOD}" target="_blank" rel="noopener">${x.kod}</a>` : ""}<p>${x.fot}</p></footer>`;
  visa.innerHTML = `${ikon("meny")}${x.visa}`;
  if (fokus) meny.querySelector(`[data-nyckel="${fokus}"]`)?.focus();
}

function helskarm(pa) {
  document.body.classList.toggle("hel", pa);
  visa.hidden = !pa;
  (pa ? visa : meny.querySelector("[data-hel]")).focus();
}

meny.addEventListener("click", (e) => {
  const k = e.target.closest("button");
  if (!k) return;
  if (k.dataset.sida) ram.contentWindow.location.href = ADRESS[k.dataset.sida] + (k.dataset.sida === "sok" ? `?q=${sprak === "en" ? "phone%20charger" : "mobilladdare"}` : "");
  if (k.dataset.sprak) ram.contentWindow.postMessage({ typ: "sprak", sprak: k.dataset.sprak }, "*");
  if ("hel" in k.dataset) helskarm(true);
  if ("fraga" in k.dataset) { oppen = !oppen; rita(); }
});
visa.addEventListener("click", () => helskarm(false));

// Sidan i ramen berättar vad den visar, så att menyn alltid stämmer
addEventListener("message", (e) => {
  if (e.source !== ram.contentWindow || e.data?.typ !== "sida") return;
  if (!Object.hasOwn(ADRESS, e.data.sida) || !Object.hasOwn(TEXT, e.data.sprak)) return;
  if (e.data.sida !== sida) oppen = false;
  ({ sida, sprak } = e.data);
  try { history.replaceState(null, "", `#${sida}`); } catch { /* går inte i alla webbläsare när filen öppnas direkt */ }
  rita();
});

rita();
ram.src = ADRESS[sida] + (sida === "sok" ? "?q=mobilladdare" : "");
