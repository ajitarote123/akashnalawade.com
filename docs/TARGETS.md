# Future targets

Roadmap to the **final** personal site: SEO-friendly, mobile-friendly, static on shared Linux hosting.

Check boxes when shipped, and add a matching DONE entry. Reorder only if priority changes — do not delete completed items.

## Final definition of done

The site is final when a phone-sized browser and a crawler can both use it well:

- [ ] Lighthouse (mobile): Performance, SEO, Best Practices, Accessibility each ≥ 90
- [x] `/`, `/about/`, `/work/` have unique title, description, canonical, and social preview tags
- [x] `/terms/`, `/credits/`, `/sitemap/` exist with unique meta and footer links
- [x] `robots.txt` + `sitemap.xml` present in `dist/`
- [x] Home HTML includes JSON-LD `Person` / `WebSite` for Akash Nalawade
- [x] No horizontal scroll at 320px; nav and CTAs meet 44px tap targets
- [x] `npm run build` output is the only deploy artifact; documented in README

## SEO

- [x] Canonical URLs on all HTML entries (`https://akashnalawade.com/…`)
- [x] Open Graph + Twitter card tags + a dedicated `og` image (1200×630)
- [x] `public/robots.txt` and `public/sitemap.xml` (with Google Image Sitemap extensions)
- [x] Comprehensive JSON-LD Graph across all pages: Person, ProfilePage, CollectionPage, TVSeries, Movie, Role, BreadcrumbList, and FAQPage (AEO)
- [x] Visible FAQ accordion section on Home matching FAQPage schema (Google compliance)
- [x] Build-time SSG prerendering of all HTML entry points (`dist/` contains full static HTML for crawlers and shared hosting)
- [x] Feature film credit: *Rivanawayali* (2022) with theatrical poster and Schema.org `Movie`
- [x] Bilingual Marathi Devanagari SEO keywords in page titles and meta tags
- [x] Semantic heading order (one `h1` per page; serial titles not competing)
- [ ] `hreflang` or in-page Marathi/English if a language toggle is added
- [x] Descriptive `alt` on any real photos; do not use empty decorative photos as content

## Mobile and accessibility

- [x] Increase nav/footer tap targets; test 320 / 390 / 768 widths
- [x] Sticky header does not hide the first heading
- [x] Focus styles on links and buttons; skip-link remains
- [x] `prefers-reduced-motion` for scroll/animation
- [x] Contrast check gold-on-maroon and muted body text
- [ ] Optional: compact header on scroll (must stay keyboard-accessible)

## Content and pages

- [x] Replace monogram hero with approved stills/headshot when provided (do not generate a likeness)
- [x] Richer Marathi intro on Home and About
- [x] Contact / booking section (Instagram + optional mailto) if requested
- [x] Floating official enquiry CTA + structured booking drawer (email, copy, Instagram, WhatsApp-ready config)
- [x] Non-overlapping floating dock with Move-to-Top button and footer auto-clearance (`Etora Web Studio` link unobstructed)
- [x] Dedicated Ad Films & Commercials showcase (`Election Commission`, `Loksatta`, `India Font`, `Opel Lift`), named plays, early TV & FTII credits (`@actors_of_lalitkalakendra`)
- [x] Golden Awards Laurels showcase for MATA Sanman and Star Pravah Parivar Puraskar on Home and About
- [x] One-click downloadable PR & Casting Media Kit (2-page A4 PDF) with portraits, bio, ad films, and filmography
- [x] Lightweight responsive Video Modal for Star Pravah promos and Rivanawayali trailer (lazy iframe on click)
- [x] Lightweight 2.5D hero portrait tilt, scroll reveals, and laurel sheen (`prefers-reduced-motion` safe)
- [x] Official footer: copyright, credits, quick links; events email on Work and About (separate from family)
- [x] Keep `src/data.js` as the only credits list; add new shows there first
- [x] Swap in the 10 Sep 2026 WhatsApp album once the actual image files are exported (zip was chat text only)

## Performance (static hosting)

- [ ] Subset or self-host fonts; avoid unused Google Font weights
- [ ] Compress hero/og images (WebP/AVIF) with width `srcset` if photos are added
- [x] Confirm JS bundle stays acceptable for a 3-page brochure (split only if needed)
- [x] Content-hash versioning for static assets/pages (`version.json`, `?v=` cache-busting, stale-tab watcher) and Apache cache headers in `.htaccess`

## Launch

- [x] README deploy steps match the host (document root, `.htaccess`, 404)
- [x] Pre-publish review: unused CSS/data removed; all shipped images are used
- [ ] Smoke-test live URLs after first upload
- [ ] Submit sitemap in Google Search Console when the domain is live
