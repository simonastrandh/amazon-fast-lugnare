# Amazon, fast lugnare

Ett designkoncept: Amazons startsida, sökresultat och kundvagn med samma funktioner men mindre brus. Byggt i ren HTML, CSS och JavaScript.

*Independent practice project, not affiliated with Amazon. A design concept: a calmer take on Amazon's home page, search results and cart. Switch to English in the prototype menu.*

**Fristående övningsprojekt, inte kopplat till Amazon.** Inget går att köpa. Logotyp, ikoner, produktnamn och produktbilder tillhör sina ägare och visas bara för att illustrera konceptet. Några produktbilder är AI-genererade och de flesta är AI-uppskalade. Designen och koden är gjorda tillsammans med AI-assistenten Claude.

## Öppna
Ladda ner mappen och dubbelklicka på `index.html`. Inget behöver installeras.

## Det här är förbättrat
- **Startsidan:** ett motiv i taget, lugna produktrader och en samlad meny.
- **Sökresultat:** kort som är lätta att jämföra, filter som går att dölja och tydligt märkt annons.
- **Kundvagn:** grupperad efter säljare, en enda gul knapp och tydligare knappar för antal och borttagning.
- **Navigationsbaren:** bara sökraden följer med när man skrollar ner. Skrollar man upp kommer resten tillbaka.

## Filer
- `index.html` och `prototyp/` – menyn runt sidan. Den visar att det är en prototyp och hör inte till webbplatsen.
- `hem.html`, `sok.html`, `kundvagn.html` – själva sidorna. De går att öppna var för sig.
- `js/data.js` – produkter, priser och texter. Priser skrivs i ören, så 169,99 kr är `16999`.
- `js/sprak.js` – den engelska översättningen.
- `js/app.js` – karusell, sökning, filter, kundvagn och navigationsbar.
- `css/stil.css` – utseendet. Färgerna överst har samma värden som i Figma.
- `bilder/`, `typsnitt/` – bilder och typsnittet Inter.

## Inte byggt
Kassa, produktsida, inloggning och övriga undersidor. Där visas ett kort meddelande.
