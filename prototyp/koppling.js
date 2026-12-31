// I prototypen: talar om för menyn vilken sida och vilket språk som visas.
// På egen hand: visar en rad överst om att det här inte är Amazons riktiga sida.
if (parent !== window) {
  parent.postMessage({ typ: "sida", sida, sprak }, "*");
  addEventListener("message", (e) => {
    if (e.source === parent && e.data?.typ === "sprak") bytSprak(e.data.sprak);
  });
} else {
  const rad = document.createElement("aside");
  rad.style.cssText = "position:relative;z-index:21;padding:10px 16px;background:#1f5c4a;color:#faf9f5;font:600 14px/20px Inter,system-ui,sans-serif;text-align:center";
  const lank = Object.assign(document.createElement("a"), { href: "index.html", textContent: sprak === "en" ? "Open the prototype" : "Öppna prototypen" });
  lank.style.cssText = "color:inherit;text-decoration:underline;text-underline-offset:3px";
  rad.append(sprak === "en" ? "Design concept, not Amazon. " : "Designkoncept, inte Amazon. ", lank);
  document.body.prepend(rad);
}
