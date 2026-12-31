// Talar om för prototypmenyn vilken sida och vilket språk som visas.
// Gör ingenting när sidan öppnas på egen hand.
if (parent !== window) {
  parent.postMessage({ typ: "sida", sida, sprak }, "*");
  addEventListener("message", (e) => {
    if (e.source === parent && e.data?.typ === "sprak") bytSprak(e.data.sprak);
  });
}
