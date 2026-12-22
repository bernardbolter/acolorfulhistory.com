# Cursor prompt · Colour, strip reveal and adverts
## acolorfulhistory.com · 22 Dec 2026

**Before pasting:** unzip `colour-reference.zip` into the repo as `docs/colour-reference/`. It holds the working sketch, the new design system section, the accent script and the halftone picture.

**What it builds:** the strip reveal on the list, the shape behind the text, three adverts, the page transition, and two additions to the artwork page. Five stages with a stop after each, so you can look before it goes on.

**Needed from Bernard, blocks nothing:** the photograph of five framed prints; the three Berlin triptych images in Payload; approval of the accent sheet (Stage 1).

```
CURSOR: COLOUR, STRIP REVEAL AND ADVERTS

Five stages. One branch per stage, each from the last approved one. STOP after
every stage and wait for my "go". Don't merge, push or deploy. The connected
Payload API is production: read only.

READ FIRST
- CLAUDE.md
- docs/colour-reference/section-21.md   (the spec: exact values live here)
- docs/colour-reference/index.html      (working sketch. Copy its behaviour and
  look, not its code: it is one plain page, its sizes are px, its text is sample)
- docs/design-system.md

RULES
- One breakpoint, l: (769px). Font sizes in rem. Named colour tokens; the only
  raw hexes allowed are per-painting data and the values given in section 21.
- Every new string goes in the message files for all existing locales. If a
  locale is missing a translation, use English and list it in the report.
- No new npm dependencies. GSAP is already here; use it or plain CSS/WAAPI.
- Do not touch the hero choreography (hero-timeline.ts, HeroFieldLayer.tsx).
- Do not resolve the open decisions listed in CLAUDE.md.
- All timings in one exported config object: lib/revealConfig.ts.
- Gate for each stage: npm run build clean, npm run lint adds no new findings.

STAGE 0: REPORT ONLY, CHANGE NOTHING
1. Current branch, unmerged branches, uncommitted work. Is phase-c1-nav (and the
   shop work after it) merged? Say which branch this work should start from.
2. How a list item is laid out now: is the text beside or below the painting, on
   which side, does it alternate, and what changes at l:? Which component?
3. Which interludes exist on / today, in which files, and at which positions.
   Which of /shop, /prints, /commissions, /series/mediums-of-perception exist.
4. How many paintings on / have ach.hero.heroFields, ach.overlayRects and
   ach.revealSlider.transferImage. Counts only.
5. Where commission prices live, and whether they match: 50x50 cm EUR 500,
   50x100 cm EUR 700, 80x80 cm EUR 800.
6. How ArtworkAnimation is triggered, and anything else that already animates on
   navigation.
7. Anything in section 21 that will not fit this codebase, with your suggestion.
STOP.

STAGE 1: DESIGN SYSTEM + ACCENT DATA
8. Append section 21 to docs/design-system.md. Then fix only what it makes
   untrue:
   - section 1: the site is no longer map-first. / is the painting list, the map
     is /map.
   - section 14, "Do not add a second typeface": add the adverts exception.
   - section 18: the hover rectangles are replaced on list cards by the strip.
   - docs/build-spec.md section 9, "The hero is the site's one piece of motion":
     point to section 21.
9. Copy extract_accents.py to scripts/. Write a small Node script that downloads
   the primaryImage of every painting shown on / (through the existing series
   allowlist) to a git-ignored temp folder, named <slug>.<ext>, at 1200 px or
   less.
10. Run it to produce lib/painting-accents.json and
    docs/colour-reference/accents-sheet.jpg. If Python or OpenCV is missing,
    use a virtual environment outside the repo and tell me.
11. lib/paintingAccents.ts: typed getter by slug with the fallback from 21.2.
    Load it on the server and pass each card only its own entry, so the whole
    file is not sent to the browser.
STOP. Report how many are marked for review. I will send corrections; apply them
and set "locked": true.

STAGE 2: STRIP REVEAL + SHAPE ON THE LIST (sections 21.2, 21.3, 21.4, 21.8)
12. Wrap the painting image in a client component, PaintingReveal. Two layers
    from the same image source: colour below, black and white above, clipped with
    clip-path. The strip is a 1px wide canvas stretched with CSS; draw the current
    image column with drawImage each frame. Never read pixels back (R2 images
    would taint the canvas).
13. The server renders the finished state. On the client, arm each painting that
    has not played this visit (sessionStorage, in try/catch). A painting already
    on screen at load may only be armed if that happens before its first paint;
    otherwise leave it finished. Never let a painting flash colour, then black
    and white.
14. One IntersectionObserver for the list and one queue: a single reveal at a
    time. If a painting scrolls out of view mid-way, finish it at once.
15. Start only after the image has decoded. If decoding fails, show the finished
    state.
16. Strip direction follows the text side, as in 21.3.
17. Shape behind the text, year label in the accent colour, and the ground tint.
    Keep the current title font and the two-dates display if it exists; the label
    wraps the photo year.
18. The hero item gets no strip. Its shape fades when the hero lands. Clicks and
    links on a card work at every moment of the reveal.
STOP. I will look at it at 390, 768, 1200 and 1600 px.

STAGE 3: THE THREE ADVERTS (section 21.7)
19. Components: AdvertStereoCard, AdvertNotice, AdvertSmallHistories. They replace
    the present look of the interludes on /, at their present positions. If an
    interlude does not exist yet, add it: Mediums of Perception, Small Histories,
    then Commissions, after paintings 4, 8 and 12.
20. Load Abril Fatface and Old Standard TT (400, 700, 400 italic) through
    next/font in lib/fonts.ts, exposed as advert-only variables, not as general
    Tailwind font families.
21. Commissions: prices from the commission config, never typed in the component.
    If the config does not match the prices in step 5, stop and tell me. Picture:
    docs/colour-reference/img/cut.png, copied to public/adverts/. Links to
    /commissions.
22. Mediums of Perception: the three panel images of the Berlin triptych from
    Payload. If they are not there, use the newest complete triptych. If none is
    complete, leave the advert out. No stand-ins on the live site.
23. Small Histories: respects PRINTS_LIVE. While false, the button reads "Coming
    soon" and is not a link. Accepts one landscape and one portrait photograph;
    until they exist, draw five frames in CSS around five real paintings. Leave
    out the "stand-in" caption from the sketch.
24. Hover effects also work on keyboard focus. On touch, the stereoscope card
    turns to colour when it is centred on screen.
25. Add all three to /design-system.
STOP.

STAGE 4: PAGE TRANSITION (section 21.6)
26. PageWash provider in app/[locale]/layout: a fixed layer, z-index 9000 (below
    the artwork animation at 10000), holding the centred logo SVG. Use the real
    logo component; add a way to address single letters if it has none.
27. Sequence: grow the colour, call router.push, hold until the new route has
    rendered and at least 400ms have passed, then shrink. If the route is not
    ready after 4 seconds, remove the colour anyway. The layer must never stay
    stuck: clear it on error, on popstate and on unmount.
28. Runs for: opening a painting from the list, menu links, the logo, advert
    buttons. Does not run for: back and forward, filters, language change,
    links with a modifier key or a new tab, external links, the same page, and
    navigation from the map (that keeps ArtworkAnimation).
29. Growing shape: resample the outline to about 48 points and push each outward
    from the centre until the screen is covered. The sketch has this maths.
30. While it runs, clicks do nothing twice. Afterwards, focus and scroll position
    are what a normal navigation gives.
STOP.

STAGE 5: ARTWORK PAGE (section 21.5)
31. The painting's shape beside the history section, in colour. If the page has
    no history content, no shape.
32. Look back: reuse RevealSlider if it can do this; tell me if not. Handle with a
    real range input, so keyboard and screen readers work. On touch, vertical
    scrolling over the painting must still work.
STOP.

REPORT AFTER EACH STAGE
Branch and commits, files added or changed, what differs from section 21 and why,
strings that still need translation, and what I should look at.
At the end: docs/addendum-colour-and-adverts-dec2026.md.
```

*Written by Claude, 22 Dec 2026.*
