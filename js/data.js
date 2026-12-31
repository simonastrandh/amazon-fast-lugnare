// Allt innehåll på sidan. Priser anges i ören.
// frakt: true = skickas av Amazon och räknas mot gränsen för gratis leverans.
const PRODUKTER = [
  { id: "adaptrar", namn: "UGREEN USB‑C-adaptrar, 4‑pack", kort: "USB-adaptrar, 4‑pack", pris: 16999, lev: "Leverans lör 2 jan", frakt: true, marke: "UGREEN", avd: "Adaptrar", detaljer: "Grå · I lager", sok: "mobilladdare laddare usb elektronik phone charger electronics" },
  { id: "sidobord", namn: "VASAGLE sidobord med grenuttag, 3 hyllor", kort: "Sidobord med eluttag", pris: 69599, lev: "Leverans 13–15 jan", saljare: "songmics", marke: "VASAGLE", avd: "Möbler", detaljer: "Krämig vit · I lager · Kan inte slås in som present", sok: "hem bord möbel home" },
  { id: "grenuttag", namn: "Grenuttag för skrivbord", pris: 12900, lev: "Leverans måndag", frakt: true, avd: "El", detaljer: "Vit · I lager", sok: "elektronik uttag kontor electronics office" },
  { id: "magnetlist", namn: "Magnetlist för knivar", pris: 14900, lev: "Leverans tisdag", frakt: true, avd: "Kök", detaljer: "Rostfritt stål · I lager", sok: "kniv hem kök home" },
  { id: "horlurar", namn: "Trådlösa hörlurar", pris: 99900, lev: "Leverans måndag", frakt: true, avd: "Ljud", detaljer: "Ljusgrå · I lager", sok: "elektronik musik electronics music" },
  { id: "kamera", namn: "Direktfilmskamera", pris: 89000, lev: "Leverans måndag", frakt: true, avd: "Foto", detaljer: "Mintgrön · I lager", sok: "elektronik foto electronics" },
  { id: "klocka", namn: "Smartklocka", pris: 169900, lev: "Leverans tisdag", frakt: true, avd: "Klockor", detaljer: "Rosa · I lager", sok: "elektronik träning electronics fitness" },
  { id: "hogtalare", namn: "Bluetooth-högtalare", pris: 95100, lev: "Leverans måndag", frakt: true, avd: "Ljud", detaljer: "Blå · I lager", sok: "elektronik musik electronics music" },
  { id: "m125", namn: "Motorola USB-laddare 125 W USB‑C", pris: 56779, lev: "Leverans sön 3 jan", frakt: true, betyg: 5.0, antal: 4, marke: "Motorola", avd: "Väggladdare", detaljer: "Svart · I lager", sok: "mobilladdare elektronik phone charger electronics", sponsrad: true },
  { id: "m33", namn: "Motorola USB-laddare 33 W USB‑A", pris: 22611, lev: "Leverans sön 3 jan", frakt: true, betyg: 4.7, antal: 462, marke: "Motorola", avd: "Väggladdare", detaljer: "Svart · I lager", sok: "mobilladdare elektronik phone charger electronics", sponsrad: true },
  { id: "m682", namn: "Motorola väggladdare SJMC682", pris: 34776, lev: "Leverans lör 2 jan", frakt: true, betyg: 4.7, antal: 162, marke: "Motorola", avd: "Väggladdare", detaljer: "Svart · I lager", sok: "mobilladdare elektronik phone charger electronics", sponsrad: true },
  { id: "vagg-svart", namn: "Väggladdare, svart", pris: 14900, lev: "Leverans söndag", avd: "Väggladdare", frakt: true, detaljer: "Svart · I lager", sok: "mobilladdare elektronik phone charger electronics" },
  { id: "vagg-vit", namn: "Väggladdare, vit", pris: 19900, lev: "Leverans söndag", avd: "Väggladdare", frakt: true, detaljer: "Vit · I lager", sok: "mobilladdare elektronik phone charger electronics" },
  { id: "vagg-gra", namn: "Väggladdare, grå", pris: 17900, lev: "Leverans söndag", avd: "Väggladdare", frakt: true, detaljer: "Grå · I lager", sok: "mobilladdare elektronik phone charger electronics" },
  { id: "vagg-kabel", namn: "Väggladdare, med kabel", pris: 24900, lev: "Leverans söndag", avd: "Väggladdare", frakt: true, detaljer: "Vit · I lager", sok: "mobilladdare elektronik phone charger electronics" },
  { id: "laddbox", namn: "bokman Typ 2 mobil laddbox 11 kW, 16 A CEE 3-fas", pris: 159900, lev: "Gratis leverans sön 3 jan", saljare: "bokman", betyg: 4.6, antal: 372, marke: "bokman", avd: "Laddboxar", detaljer: "5 m · I lager", annons: true },
];

const SALJARE = {
  amazon: { namn: "Skickas av Amazon", rubrik: "Leverans lör 2 jan" },
  songmics: { namn: "Säljs och skickas av SONGMICS HOME SE", rubrik: "Gratis leverans 13–15 jan" },
  bokman: { namn: "Säljs och skickas av bokman", rubrik: "Gratis leverans sön 3 jan" },
};

const FRI_FRAKT = 34900;

const KARUSELL = [
  { bild: "smart-hem", farg: "mist", rubrik: "Gör ditt<br>hem smartare", under: "Teknik som förvandlar ditt hem", knapp: "Visa smarta hem", namn: "Smart hem" },
  { bild: "bastsaljare", farg: "amber", rubrik: "Låga priser på<br>bästsäljare", knapp: "Visa bästsäljare", namn: "Bästsäljare" },
  { bild: "nytt", farg: "lemon", rubrik: "Nytt på<br>Amazon", under: "Ny dag, nya lanseringar", knapp: "Visa nyheter", namn: "Nyheter" },
  { bild: "kundfavoriter", farg: "peach", rubrik: "Kundfavoriter", knapp: "Visa kundfavoriter", namn: "Kundfavoriter" },
  { bild: "julklappar", farg: "forest", rubrik: "Julklappar<br>helt enkelt", under: "Echo, Fire TV och mer", knapp: "Visa julklappar", namn: "Julklappar" },
];

const RADER = [
  { rubrik: "Fortsätt där du var", ids: ["adaptrar", "sidobord", "grenuttag", "magnetlist", "m33", "m125", "m682"] },
  { rubrik: "Rekommenderat för dig", ids: ["horlurar", "kamera", "klocka", "hogtalare", "vagg-svart", "vagg-vit", "vagg-kabel"] },
];

const TEMAN = ["Dagens erbjudanden", "Bästsäljare på Amazon", "Köp 4 spara 5 %", "Nordic Brands", "Allt för din vardag", "Låga priser på bästsäljare", "Internet­favoriter", "Nytt i butik", "Toppmärken"];

const KORT = [
  { rubrik: "Enkla sätt att laga kläder & skor", farg: "sage", rutor: [["lappar-klader", "Lappar till kläder"], ["blixtlas", "Laga blixtlås"], ["lappar-skor", "Lappar till skor"], ["sykit", "Sykit & mer"]] },
  { rubrik: "Säsongsfavoriter", farg: "mist2", rutor: [["herr", "Herrmode"], ["dam", "Dammode"], ["vinterskonhet", "Vinterskönhet"], ["vinterhem", "Vinterhem"]] },
  { rubrik: "Populärt på sociala medier", farg: "sand", rutor: [["resan", "Till resan"], ["skonhet", "Skönhet"], ["viralt", "Viralt"], ["stadning", "För städning"]] },
];

const MENY = [
  { rubrik: "Handla efter kategori", val: ["Böcker", "Elektronik, datorer & kontor", "Hem, kök, trädgård & husdjur", "Bygg, el & verktyg"] },
  { rubrik: "Amazon-enheter", val: ["Echo & Alexa", "Fire TV", "Kindle läsplattor & böcker", "Audible-ljudböcker"] },
  { rubrik: "Genvägar", val: ["Erbjudanden", "Bästsäljare", "Nyheter", "Prime", "Presentkort", "Utvalda butiker", "Prime Video"] },
];

const KONTO = ["Beställningar", "Returer", "Listor", "Adresser", "Konto och inställningar", "Logga ut"];
