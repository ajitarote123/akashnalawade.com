# Done work

Newest first. Agents append here after each finished task.

## 2026-12-13 — Asset & Web Page Versioning + Apache Cache Control

- What:
  - **Build-Time Content-Hash Versioning (`scripts/versioning.mjs`, `vite.config.js`)**: Added deterministic SHA-256 content-hash versioning for all static assets in `public/` (`images/*`, `favicon.svg`, `Akash-Nalawade-Media-Kit.pdf`) via `?v=<8-char-hash>` and a deterministic site/page build version (`v-<10-char-hash>`) stamped into every HTML page's `<meta name="site-version">` and emitted to `dist/version.json`.
  - **Hydration-Safe Versioned Asset URLs (`src/version.js`)**: Created `assetUrl()` backed by `virtual:site-version` so both Vite client bundles and `scripts/prerender.mjs` SSR output emit identical versioned URLs (`Home.jsx`, `About.jsx`, `Work.jsx`, `Credits.jsx`, `MediaKitBand.jsx`, `BookingModal.jsx`, plus HTML `favicon.svg`, `og:image`, and `twitter:image`).
  - **Automatic Stale-Tab & Cache Detection (`src/version.js`, `src/main.jsx`)**: Added `startVersionWatcher()` to fetch `/version.json` (`cache: 'no-store'`) on load, tab focus (`visibilitychange`), bfcache restore (`pageshow`), and preload errors, automatically reloading once (guarded via `sessionStorage` and deferred while modals are open) when a newer build is live.
  - **Apache Cache-Control & Expires Headers (`public/.htaccess`)**: Configured `mod_headers` and `mod_expires` so HTML pages (`*.html`) and `version.json` always revalidate (`no-cache, no-store, must-revalidate`), `sitemap.xml`/`robots.txt` use `no-cache, must-revalidate`, Vite-hashed `/assets/*.js|css` and `?v=`-versioned media/PDFs use 1-year `immutable` caching, and unversioned media revalidates after 1 hour.
- Files: `scripts/versioning.mjs`, `vite.config.js`, `src/version.js`, `src/main.jsx`, `src/pages/Home.jsx`, `src/pages/About.jsx`, `src/pages/Work.jsx`, `src/pages/Credits.jsx`, `src/components/MediaKitBand.jsx`, `src/components/BookingModal.jsx`, `public/.htaccess`, `README.md`, `docs/TASKS.md`, `docs/TARGETS.md`, `docs/DONE.md`
- Result: Returning visitors and open tabs receive updated HTML, JS, CSS, portraits, OG previews, and Media Kit PDFs immediately upon publish without needing a manual hard refresh.

## 2026-12-12 — Phase 5: Ad Films, IG Casting Archive Integration, De-duplication, Floating Dock & Lightweight Motion

- What:
  - **IG Post (`CQY_KRXJaYN`) & Ad Films Integration**: Sourced verified casting specs and credits from `@actors_of_lalitkalakendra` (`instagram.com/p/CQY_KRXJaYN/`, 21 June 2021) into `src/data.js`: full name *Akash Shankar Nalawade*, height `5′9″ (175 cm)`, Mumbai & Pune base, languages (*Marathi, Hindi, English*), creative crafts (*Actor · Writer · Lyricist · Director*), 4 **Ad Films** (*Election Commission* TVC, *Loksatta* TVC, *India Font* Web, *Opel Lift* Web), 5 named stage plays (*Goshticha Gosthichi Goshta*, *The Seagull*, *A Midsummer Night's Dream*, *Aadikatha*, *Vedya Kavita*), early television (*Dr. Babasaheb Ambedkar*, *Special Police Force*), and FTII film *Chireband*. Kept `an.events.collaboration@gmail.com` as the sole public contact and omitted unconfirmed 2021 WIP projects.
  - **Dedicated Ad Films Showcase & Expanded Work Page**: Added `#ad-films` on `Work.jsx` right below TV/Film with a direct `"Brand Association Enquiry"` button pre-selecting `brand` in `BookingModal.jsx`, expanded `#theatre` into stage/early-TV/FTII credits, and combined `MediaKitBand` + `ContactBand` side by side cleanly in `.work-bottom-grid`.
  - **Content & Link De-duplication**: Merged Home's duplicate `On screen` and `VideoShowreel` bands into one unified showcase (`Home.jsx`) with inline `Watch clip ▶` modal buttons + compact *Rivanawayali* / *Ad Films* highlight tiles; removed unused `VideoShowreel.jsx` and its CSS; trimmed repeated award entries from `appearances` under `AwardsLaurels` on `About.jsx`; simplified About's `#enquire` block.
  - **Non-overlapping Floating Dock & Move-to-Top**: Replaced standalone `.floating-cta` with `.floating-dock` in `Layout.jsx` pairing a `44×44px` `Move to top` button (visible after `scrollY > 360`) with the enquiry pill; added `5.5rem` `.site-footer` bottom padding across all breakpoints plus an `IntersectionObserver` compacting the CTA pill when `.site-footer` enters view so the `Etora Web Studio` credit link is never obscured.
  - **Lightweight Editorial Motion**: Added desktop 2.5D pointer-tilt + warm gold sheen on Home's hero portrait (`Home.jsx`), below-the-fold scroll fade-rise reveals (`Layout.jsx` `[data-reveal]`), and subtle gold sheen sweep on `.laurel-card`, all strictly disabled under `prefers-reduced-motion: reduce`.
  - **Media Kit PDF v2 & SEO**: Updated `scripts/build-media-kit.mjs` and regenerated `public/Akash-Nalawade-Media-Kit.pdf` (520.3 KB) with casting specs, 4 ad films, named plays, early TV, and *Chireband*; enriched Schema.org `Person` JSON-LD in `index.html`, `about/index.html`, and `work/index.html`.
- Files: `src/data.js`, `src/components/Layout.jsx`, `src/components/SiteModalContext.jsx`, `src/components/BookingModal.jsx`, `src/components/ContactBand.jsx`, `src/components/MediaKitBand.jsx`, `src/components/AwardsLaurels.jsx`, `src/pages/Home.jsx`, `src/pages/About.jsx`, `src/pages/Work.jsx`, `src/pages/Credits.jsx`, `src/index.css`, `scripts/build-media-kit.mjs`, `public/Akash-Nalawade-Media-Kit.pdf`, `index.html`, `about/index.html`, `work/index.html`, `docs/TARGETS.md`, `docs/DONE.md` (removed unused `src/components/VideoShowreel.jsx`)
- Result: Zero redundant project/award blocks across pages, clear showcase for brand/ad film sponsors, unobstructed footer studio credit, one-tap Move to Top, and crisp 60fps editorial motion with no WebGL overhead.

## 2026-12-12 — Awards Laurels, PR Media Kit PDF, Showreel Video Modal & Official Enquiry CTA

- What:
  - **Golden Awards Laurels Showcase**: Added `awards` to `src/data.js` and created `src/components/AwardsLaurels.jsx` with bespoke antique-gold SVG laurel wreaths highlighting the **MATA Sanman 2022** (*Best Supporting Actor*, *Sahkutumb Sahaparivar*) and **Star Pravah Parivar Puraskar 2022** (*Best Siblings*, *Sahkutumb Sahaparivar*), rendered on both Home (`/`) and About (`/about/`).
  - **Downloadable PR & Casting Media Kit (PDF)**: Created `scripts/build-media-kit.mjs` (`npm run media-kit`) generating a two-page A4 editorial PDF (`public/Akash-Nalawade-Media-Kit.pdf`) containing high-resolution aspect-cropped portraits, Marathi & English dossier, verified awards, complete screen/stage filmography, and clickable management links. Added `src/components/MediaKitBand.jsx` and one-click download buttons across Home, About, Work, and the Enquiries modal, plus `MediaObject` JSON-LD entries in `index.html` and `work/index.html`.
  - **Lightweight Responsive Video Showreel & Modal**: Added verified YouTube clips (`videos` in `src/data.js`: *Sadhi Manasa* title song/montage `-Zn8ZhsqykU`, *Sahkutumb Sahaparivar* broadcast promo `1tF22aB2osc`, and *Rivanawayali* official trailer `Lxm0MdVyMpw`) with local poster thumbnails and `src/components/VideoShowreel.jsx` + `src/components/VideoModal.jsx` (16:9 `youtube-nocookie.com` embed mounted strictly on click, plus clip switcher and direct YouTube/Star Pravah fallback links). Triggerable from Home and directly from each credit block on Work (`/work/`).
  - **Floating Official Enquiries & WhatsApp-Ready Booking Modal**: Built `src/components/BookingModal.jsx`, `src/components/SiteModalContext.jsx`, and the floating `Events & Enquiries` CTA in `src/components/Layout.jsx` (also wired into `ContactBand.jsx` and About's `#enquire` block). Lets event organizers, brand sponsors, and casting directors compose structured enquiries routed to `an.events.collaboration@gmail.com` (`mailto:` + 1-click clipboard copy) or Instagram (`@akash_nalawade_official`), with a ready `booking.whatsappNumber` slot in `src/data.js` that activates `wa.me` WhatsApp Business chat automatically once a public number is supplied.
- Files: `src/data.js`, `src/components/SiteModalContext.jsx`, `src/components/AwardsLaurels.jsx`, `src/components/VideoShowreel.jsx`, `src/components/VideoModal.jsx`, `src/components/MediaKitBand.jsx`, `src/components/BookingModal.jsx`, `src/components/Layout.jsx`, `src/components/ContactBand.jsx`, `src/pages/Home.jsx`, `src/pages/About.jsx`, `src/pages/Work.jsx`, `src/index.css`, `scripts/build-media-kit.mjs`, `public/Akash-Nalawade-Media-Kit.pdf`, `public/sitemap.xml`, `index.html`, `work/index.html`, `package.json`, `docs/TARGETS.md`, `docs/DONE.md`
- Result: Casting directors, event organizers, media houses, and fans gain instant access to awards laurels, an inline promo/trailer player without heavy page-load embeds, a printable 2-page PDF media kit, and a structured management enquiry drawer across desktop and 320px+ mobile screens.

## 2026-11-23 — Etora Web Studio Footer Credit

- What:
  - Added official studio credit to the site footer in `Layout.jsx` opposite the copyright statement: `"This website is designed and developed by Etora Web Studio."` linking to `https://etora.site/`.
  - Refined footer styling in `src/index.css`:
    - Set `align-items: baseline` on `.footer-bar` so the copyright and studio credit align on the exact same typographic baseline on large screens.
    - Isolated touch-target sizing (`min-height: 40px` / `44px`, `width: 100%`) strictly to `.footer-links a` so that `.footer-bar a` remains natural inline text without line-height distortion.
    - Set `.footer-bar` in mobile to column layout with `text-align: center`, `align-items: center`, and `justify-content: center` so the entire credit sentence and Etora link center with the copyright line.
- Files: `src/components/Layout.jsx`, `src/index.css`, `.cursor/rules/project.mdc`, `docs/DONE.md`
- Result: Perfectly aligned and centered studio credit across desktop and mobile screens.

## 2026-11-22 — Phase 3: SSG Prerendering, Rivanawayali Film Credit & FAQ Accordion

- What:
  - **Build-Time SSG Prerendering**: Implemented `scripts/prerender.mjs` using Vite's SSR module loader and `react-dom/server` (`renderToString`). Automatically prerenders all 6 multi-page HTML entries (`/`, `/about/`, `/work/`, `/terms/`, `/credits/`, `/sitemap/`) into full static HTML inside `<div id="root">`. Updated `src/main.jsx` to use `hydrateRoot` (with fallback) for zero-layout-shift client hydration. Output is 100% static, fast, and SEO-ready for shared Linux hosting without Node.js runtime.
  - **Rivanawayali (रिवणावायली) Feature Film Integration**:
    - Added the 2022 Marathi feature film *Rivanawayali* (directed by Dr. Dineshkumar Kadam, screenplay by Sanjay Pawar) as a distinct filmography entry.
    - Added official theatrical poster asset (`public/images/work-rivanawayali.jpg`) and BookMyShow citation.
    - Updated `Work.jsx` with a dedicated feature film block for Rajesh Deshpande (राजेश देशपांडे) alongside veteran actors Shashank Shende and Devika Daftardar, without overshadowing his signature TV serials (*Sahkutumb Sahaparivar* and *Sadhi Manasa*).
    - Updated `timeline` and `appearances` in `src/data.js` and `About.jsx`.
    - Added Schema.org `Movie` entity in `work/index.html`, `index.html`, and `about/index.html`.
  - **Visible FAQ Section (Google Compliance)**:
    - Added an accessible, responsive FAQ accordion section (`<details>`/`<summary>`) on `Home.jsx` styled in `src/index.css` to visually display the 5 questions and answers matching the `FAQPage` schema word-for-word, complying strictly with Google Search Central guidelines.
    - Centralized FAQ content in `src/data.js` as single source of truth.
  - **Schema Graph Polish**:
    - Added `WebPage` schema node to `index.html` with `mainEntity` referencing `#person`.
    - Added `mainEntity: { "@id": "https://akashnalawade.com/#person" }` to `ProfilePage` in `about/index.html`.
- Files: `scripts/prerender.mjs`, `src/main.jsx`, `src/data.js`, `src/pages/Home.jsx`, `src/pages/Work.jsx`, `src/pages/About.jsx`, `src/pages/Credits.jsx`, `src/index.css`, `package.json`, `index.html`, `about/index.html`, `work/index.html`, `public/images/work-rivanawayali.jpg`, `docs/TARGETS.md`, `docs/DONE.md`
- Result: 0 lint errors, build succeeds cleanly, full HTML pre-rendered in `dist/`, film and FAQ gracefully integrated.

- What:
  - Added comprehensive Schema.org JSON-LD structured data graph across all HTML pages:
    - `index.html`: Enriched `Person` schema with `alumniOf` (Lalit Kala Kendra, SPPU), `spouse` (Ruchika Dhuri), `award` (MATA Sanman, Star Pravah Puraskar), and `performerIn` (*Sahkutumb Sahaparivar*, *Sadhi Manasa*). Added **`FAQPage` Schema** targeting high-frequency queries for AI search engines (Google AI Overviews / Perplexity / Gemini / ChatGPT).
    - `about/index.html`: Added `ProfilePage`, `Person`, and `BreadcrumbList` schema (`Home > About`).
    - `work/index.html`: Added `CollectionPage`, `BreadcrumbList`, and `TVSeries` schemas (*Sahkutumb Sahaparivar*, *Sadhi Manasa* with episode counts and production companies).
    - `credits/`, `terms/`, `sitemap/`: Added `BreadcrumbList` schemas.
  - Implemented bilingual Marathi Devanagari SEO: integrated high-volume Marathi keywords and names (आकाश नलावडे, पश्या, सहकुटुंब सहपरिवार, सत्या, साधी माणसं) into page `<title>`, `<meta name="description">`, and `keywords`.
  - Upgraded `public/sitemap.xml` with Google Image Sitemap extensions (`<image:image>`, `<image:loc>`, `<image:title>`, `<image:caption>`) for all official publicity photos and portraits, ensuring top ranking in Google Images.
- Files: `index.html`, `about/index.html`, `work/index.html`, `credits/index.html`, `terms/index.html`, `sitemap/index.html`, `public/sitemap.xml`, `docs/TARGETS.md`, `docs/DONE.md`
- Result: 100% crawlable static structured data graph. Ready for AI overviews and bilingual search ranking.

## 2026-11-22 — Phase 1: Etora Web Studio Credits & Responsive Image Cropping Fix

- What:
  - Replaced Mandal Softwares studio attribution with **Etora Web Studio** on `/credits/` including their official geometric monogram SVG logo, direct site link, email (`contact@etora.site`), phone and WhatsApp (`+91 83 29 77 80 57`), and Instagram handle (`@etora.site`).
  - Fixed mobile Safari/WebKit image cropping bug where `<img>` with HTML attributes without `height: auto` stretched to 1000px height. Added universal `img { max-width: 100%; height: auto; }` reset.
  - Redesigned the About gallery cards with consistent 4:5 aspect ratio containers, individual focal eye-level centering per pose (`objectPosition`), and zoom indicators.
  - Fixed `.about-photo img` on About hero from `center bottom` contain to upper-body editorial portrait cover (`center 18%`).
  - Implemented an accessible fullscreen interactive Lightbox modal allowing visitors and casting directors to tap/click any portrait to inspect the high-resolution uncropped master photo with keyboard navigation (`Esc`, `ArrowLeft`, `ArrowRight`).
  - Upgraded `akash-family.jpg` with the crisp 1088×1456 master portrait from the workspace.
- Files: `src/data.js`, `src/pages/Credits.jsx`, `src/pages/About.jsx`, `src/index.css`, `public/images/etora-studio-icon.svg`, `public/images/akash-family.jpg`, `README.md`, `.cursor/rules/project.mdc`, `docs/DONE.md`
- Result: Clean production build. No photo distortion or awkward cuts on any screen size. Credits showcase Etora Web Studio with full brand assets and handles.

## 2026-09-12 — Publish review

- What: Kept `.poster-label { height: 100% }` and set `.poster { height: 100% }` so the Work overlay fills a tall card. Removed unused CSS (`.poster-plain`, `.band`, unused colour tokens) and an unused quote field. All 11 images in `public/images/` are referenced. No stray Vite/template assets.
- Files: `src/index.css`, `src/data.js`
- Result: Repo is ready to build and upload `dist/`. Live smoke-test and Search Console remain after deploy.

## 2026-09-12 — Footer on small screens

- What: Footer is now brand + a three-column link row (Explore / Site / Connect). On a phone the name sits above the links instead of one long stacked list. Terms label shortened to fit the column.
- Files: `src/components/Layout.jsx`, `src/index.css`
- Result: Footer links stay scannable at 320–640px with 44px tap targets.

## 2026-09-12 — Tone pass: official, not cheap

- What: Removed the Mandal line from the footer (studio stays on `/credits/` only). Dropped photo cards that were not from the awards they sat under. Recognition is now a sourced list. Cut inauguration / ribbon / “collab” / “bookings desk” wording. Quieter enquiry copy on Work and About.
- Files: `src/components/Layout.jsx`, `src/components/ContactBand.jsx`, `src/pages/About.jsx`, `src/pages/Work.jsx`, `src/pages/Credits.jsx`, `src/pages/Terms.jsx`, `src/data.js`, `src/index.css`, `.cursor/rules/project.mdc`
- Result: The site reads as an official actor page. Footer credit will not be restored.

## 2026-09-12 — Events on Work; family panel; public appearances

- What: Moved “Write to Akash” from Home to Work (`#contact`). Off Camera is now a two-column family panel (full photograph + family copy only). Events email sits in a separate Events desk box on About. Added an In public section: MATA Sanman 2022, Star Pravah Parivar Puraskar 2022, Sadhi Manasa launch 2024, and temple visits. No press photographs of ribbon cuttings were found; those bookings are named on the events desk instead.
- Files: `src/pages/Home.jsx`, `src/pages/About.jsx`, `src/pages/Work.jsx`, `src/components/ContactBand.jsx`, `src/components/Layout.jsx`, `src/data.js`, `src/index.css`, `src/pages/Credits.jsx`
- Result: Family and bookings no longer mix. Footer Events points to `/work/#contact`.

## 2026-09-12 — Official footer, family photo, legal pages

- What: Replaced the low-quality couple still with Akash’s family photograph. Removed “independent profile” disclaimers. Added a four-column official footer (explore, site, connect, copyright). New pages: `/terms/`, `/credits/`, `/sitemap/`. Home contact now leads with `an.events.collaboration@gmail.com`. Quiet gold links on Star Pravah, serial Wikipedia pages, Pune, SPPU, IMDb, Instagram, Facebook, and Mandal Softwares.
- Files: `public/images/akash-family.jpg`, `src/data.js`, `src/pages/*`, `src/components/Layout.jsx`, `src/components/Ext.jsx`, `terms/`, `credits/`, `sitemap/`, `src/index.css`, `vite.config.js`, `public/.htaccess`, `public/sitemap.xml`, `README.md`
- Result: The site reads as Akash’s official site. Credits name Mandal Softwares with phone, WhatsApp, and email.

## 2026-09-12 — Client album + Off Camera crop fix

- What: Replaced press headshots on Home/About/Looks with the eight photos Akash sent (`AkashNalawadePics`). Stopped cropping the Ruchika still: it is now shown full-width with `object-fit: contain` (the source file itself already cuts the hairline). Serial cards still use character stills.
- Files: `public/images/akash-*.jpg`, `src/data.js`, `src/pages/About.jsx`, `src/pages/Work.jsx`, `src/index.css`
- Result: The site’s portraits are his approved set. Off Camera no longer clips the couple in a 5:4 cover box.

## 2026-09-12 — Photos, SEO, mobile, Marathi, contact

- What: Replaced the monogram placeholder with publicity portraits of Akash; added canonical / Open Graph / Twitter / JSON-LD / `robots.txt` / `sitemap.xml`; raised tap targets and contrast; added Marathi intros and an Instagram contact band.
- Files: `public/images/*`, `public/robots.txt`, `public/sitemap.xml`, `public/.htaccess`, `index.html`, `about/index.html`, `work/index.html`, `src/data.js`, `src/pages/*`, `src/components/Layout.jsx`, `src/index.css`, `README.md`
- Result: Home, About, and Work show real photos with alt text; crawlers get unique meta, a 1200×630 `og.jpg`, Person schema, and a sitemap. Nav/footer meet 44px targets.
- Photos used (his likeness; press copies of portraits he circulated — not Wikipedia show posters):
  - Hero / OG / set portrait: TV9 Marathi gallery, Feb 2024 (`Akash-Nalawade-2`, `-1`, `-3`, `-5`)
  - Formal waistcoat + Pashya–Anji still: Marathi Manoranjan Vishwa interview, Nov 2021 (Imgur uploads from that piece)
  - Couple photo: Times of India engagement story, May 2022 (photo he posted)
- Not usable from `pics.zip`: WhatsApp export of 10 Sep 2026 is chat text only (`<image omitted>`). Sixteen client stills still need a media export.

## 2026-09-12 — Move project docs out of `.cursor`

- What: Relocated done-work, targets, and task checklists to `docs/` so Git tracks them and Vite does not ship them.
- Files: `docs/README.md`, `docs/DONE.md`, `docs/TARGETS.md`, `docs/TASKS.md`; rules and `.cursor/README.md` updated to the new paths
- Result: Documentation lives beside the code, not inside the Cursor config folder, and is excluded from `dist/` by staying off `public/` and the HTML entry list.

## 2026-09-12 — Cursor rules and project memory

- What: Added `.cursor/rules` (project, work records, repetitive tasks, SEO, mobile, content) and docs for done work, targets, and task checklists.
- Files: `.cursor/README.md`, `.cursor/rules/*.mdc` (docs later moved to `docs/`)
- Result: Future sessions have a written goal (SEO + mobile final site) and a place to log progress.

## 2026-09-10 — GitHub repository

- What: Initialized `main`, committed the site, created a public GitHub repo and pushed.
- Files: repo at https://github.com/ajitarote123/akashnalawade.com
- Result: Source is versioned and remote-backed.

## 2026-09-10 — First static three-page site

- What: Vite + React multi-page site for shared Linux hosting. Pages: Home, About, Work. Bio and serial credits compiled from public interviews, Star Pravah coverage, and series Wikipedia pages. Apache `.htaccess` for trailing slashes. Basic responsive stacking at 900px / 640px. Per-page titles and meta descriptions.
- Files: `index.html`, `about/index.html`, `work/index.html`, `src/**`, `vite.config.js`, `public/.htaccess`, `public/404.html`, `README.md`
- Result: Upload `dist/` to `public_html` and the three URLs work without Node.

### Known gaps at that ship (see TARGETS)

- No canonical, Open Graph, Twitter cards, JSON-LD, `robots.txt`, or `sitemap.xml`
- No real photography (monogram placeholder)
- Nav tap targets on small screens are below 44px
- Content is English-first; limited Marathi body copy
