# PAY DAY / Collector 052

A retro, mobile-first collection tracker for Norm's Meowth family and associated collectibles.
No framework, build process, API key, or backend needed. Serve the folder as a static website.

## Start
Open index.html in a browser (or run python3 -m http.server 8000 in the directory and visit http://localhost:8000). For GitHub Pages, commit these files to the repository root, then enable Pages from main / (root) in Settings → Pages.

## Collection rules
- Target: each English release and distinct English printing/foil/stamp/edition, plus one preferred version of a genuinely foreign-exclusive release (Japanese, then Chinese, then other languages).
- Optional: translations/reprints of an existing English target.
- Review: ambiguous exclusivity or unidentified printing. Decide before including in progress.
- Excluded: custom art and unrelated extras. They remain in the personal archive.
- Owned quantity is physical copies; target progress uses unique catalog records, not quantity.
- Seed: 72 physical items, 53 Meowth, 9 evolution cards, 10 related items (including 2 custom art cards and 3 unrelated Rattata/Raticate).
- Catalog is a starter checklist, NOT an exhaustive worldwide list; some numbers, finish variants, international exclusivity, provenance and condition require verification.
- 2010 Meowth and vintage movie card number need verification. 30th Celebration duplicate foil distinctions and older Jungle copyright differences should be checked against photos.
- Card stickers are notes, NOT current values.

## Pricing
Open a record, click Find catalog matches, inspect a candidate, confirm exact edition/language/foil and choose the matching TCGplayer USD market variant (TCGdex API). For languages or prints without a reliable match, use sold-listing research and enter USD price, source and date manually. A refresh button updates only previously linked and confirmed market variants. Market prices are not an appraisal of damaged or graded copies. Unknown prices remain blank and totals are partial; custom art is not counted toward the priced TCG total. Imported data can include manual prices for art.

## Data
All changes are browser-local using localStorage. Export JSON before switching devices or clearing browser data. Import replaces current records after confirmation. The two supplied art photos are included; optionally attach other photos using the card editor. Personal photos, seed ownership and creator notes become public if included in a public GitHub Pages deployment; remove them or use a private arrangement if that's not wanted. Edits in the browser are not uploaded to the repository or shared between devices. 

Sources for the initial checklist:
- https://bulbapedia.bulbagarden.net/wiki/Meowth_(TCG)
- https://bulbapedia.bulbagarden.net/wiki/Persian_(TCG)
- https://bulbapedia.bulbagarden.net/wiki/Perrserker_(TCG)
- https://tcgdex.dev/rest/filtering-sorting-pagination
- https://tcgdex.dev/markets-prices

Unofficial personal collector tool; not affiliated with Pokémon. Card artwork belongs to the respective creators/rights holders.

## v0.2.0 — Rocket Archives

- Master set and worldwide views; separate English and foreign-exclusive progress, artwork coverage and partial market-price coverage.
- Global TCGdex discovery by language and card name. Imported candidates are unowned and Review, not automatically part of the master set. Confirm edition, foil, stamps, cameos and English-equivalent rules manually.
- English scanner links catalog artwork only after one exact name, number and set match. Artwork is a representative catalog image, not proof of a particular foil. Basic market variants can receive USD prices only if explicitly supported by the catalog and dated; manual prices and damaged/graded copies are not overwritten. Special promos, stamps and other unresolved finishes require manual verification.
- Catalog availability varies by language; not a comprehensive master checklist, and non-TCG items are manually curated. No live update happens until you select a lookup action. Reference: https://tcgdex.dev/reference/card and https://tcgdex.dev/status.
- The existing browser storage key and initial collection are unchanged. Export JSON before major updates or switching devices; GitHub does not synchronize your personal browser data.

## v0.3.0 — Lucky Cat Vault

- Nine records per virtual binder page, family shelves, separate owned/all/missing views and quick hunting priority controls. On narrow screens pockets use two columns rather than three.
- Species classification is inferred from name/category; manually override unknown or incorrectly inferred family in the record editor. Cameo, vintage, custom art and unrelated items use their category shelf. Artist and optional creator/reference URL can be added without altering source price metadata.
- Compare up to four tracked records, including different languages and variants. Comparison is manual, not an automatic claim of equivalence. Catalog images remain representative, and missing images use placeholders.
- Show mode: star priorities, search, quick-add ownership, set an optional USD spending budget, log purchases by total paid and quantity, and undo logged buys. Paid prices are not market estimates. Purchases are stored on each associated card; deleting that card also deletes its receipts. Starting a new session preserves ownership and historical purchase entries, but only the active session is displayed.
- Known checklist milestones are not a worldwide completion percentage. No verified new catalog records are added by this UI upgrade; manual discovery and verification remain available.
- Collection backup now includes active show-session settings and purchase history. Older backups remain importable. Data is browser-local; no account or automatic multi-device synchronization.

## v0.3.1 — Lucky Cat visual edition

- Original generated maneki-neko hero illustration, embedded as a locally served optimized WebP in `artwork.css` (no external image request). Decorative illustration is not a Pokémon card or a depiction of a catalog print.
- Red-and-brass hardware-inspired header, LCD-style progress bar, sticky navigation, full-card artwork frames, differentiated missing/unlinked prints, and refreshed binder, comparison and card-show surfaces.
- Hero shortcuts open the existing vault and target hunt list; all original collection and market controls remain in place.
- Real card photographs and linked catalog artwork are still displayed unaltered. Missing art is explicitly labeled; use Rocket Archives to link the actual catalog artwork. No new inventory records or assumed artwork matches are introduced.

### v0.3.2 — Rocket Night Edition
A pixel-style collector terminal with original procedural lucky-cat artwork, a persistent Rocket Night theme, and optional original generated sound cues. Sound effects are off initially; enable them with the header switch. Acquisition cues play on successful saved increases in owned quantity; known checklist, category, and set milestones celebrate only when the existing target membership remains unchanged and becomes fully owned. Imports do not play acquisition or completion sounds. The inventory storage key and catalog remain unchanged.

### v0.3.3 — Rounded Collector Edition
Restores the original lucky-cat banner in a compact daytime dashboard, uses new original handheld-console artwork in Rocket Night, and keeps a custom embedded pixel display font and pixel coin logo. Rounded surfaces, fixed top controls, horizontally scrollable fixed bottom collection views, compact archive controls, and the LCD completion meter work in both themes. The virtual binder now renders every matching print on one continuously scrollable grid, with no pagination. Metadata-based metallic frames distinguish foil, gold, iridescent, and rare prints without altering source card artwork or grading/identifying the actual foil. Sound is on by default unless explicitly muted; browser audio unlocks with a user gesture. Existing inventory and backup schema are unchanged.
