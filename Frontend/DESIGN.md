# Builders Node design system

The look of buildersnode.com: warm, calm and editorial, with a little bit of
play. It is based on two references. The first is a quiet Renew-style
system: cream, brown, small Inter labels, ruled lists, colour tiles. The second
is a brighter one: a yellow card beside a photo, a big statement line, and
photos cut into shapes. Orange is the brand accent and appears in small
amounts.

This file describes what is in the code. When the code and this file
disagree, fix one of them.

- Coliving pages: `src/app/_components/coliving/` (`renew.tsx` is the kit,
  `glossy.tsx` holds the second reference's pieces, `template.tsx` and
  `from-template.tsx` are the page templates)
- Homepage sections: `src/components/*Section.tsx`
- Shared content-page pieces: `src/app/_components/` (`LandingPage.tsx`,
  `CompanyPage.tsx`, `HubPage.tsx`, `landingKit.tsx`)
- The CA site (`src/sites/ca`) has its own older look and is not covered here.

---

## 1. Colour

| Token | Hex | HSL used in code | Use |
| --- | --- | --- | --- |
| `bg` (cream) | `#FAF8F1` | `hsl(48 47% 96%)` | Page background everywhere |
| `band` | `#EFECE2` | `hsl(46 27% 91%)` | Alternate section bands, cards, the open stat row, tweet cards, arrow buttons |
| `text` | `#26170F` | `hsl(22 43% 10%)` | Headings and body text |
| `muted` | `#6F655D` | `hsl(27 9% 40%)` | Paragraphs, captions, labels |
| `line` | `rgba(38,23,15,0.12)` | `hsl(22 43% 10% / 0.12)` | Hairline rules between rows |
| `brown` | `#3A2116` | | Footer, dark panels, departures board, guide panel, tiles |
| `orange` | `#EA5404` | | Brand accent: **all primary buttons (Apply and the main call to action)**, the logo, accent words, tiles, list markers, the scroll progress bar |
| `yellow` (`SUN`) | `#E9D83E` | | Only the hero card on the coliving "for" pages |
| `blue` | `#CDD6F6` | | Tile colour |
| `sage` | `#DCDACB` | | Tile colour |
| `white` | `#FFFFFF` | | Text on brown or orange, the boarding pass |

Rules:
- Cream is the page. Brown is the weight. Orange is the spark.
- Every primary button is orange with white text. Secondary buttons are outlined.
- Apart from buttons, orange covers small areas: one tile in four, a few words or a marker.
  Never use it for a whole section background.
- Yellow appears only in the hero card. Don't use it anywhere else.
- No gradients on surfaces. The one exception is the dark overlay on hero photos,
  which keeps white text readable.
- Olive is retired. Use orange wherever older notes mention olive.

## 2. Type

- **Sans**: the site font (Inter-like). Headings use `font-normal` (400), never light or bold,
  with tight tracking.
  - H1: `text-5xl → md:text-[4.6rem–5.2rem]`, `tracking-[-0.035em]`, `leading-[1.02]`
  - H2: `text-3xl md:text-[2.6rem]`, `tracking-[-0.025em]`, `leading-[1.1]` (the `H2` constant)
  - Statement line: `text-3xl → md:text-6xl`, `leading-[1.12]`
  - Body: `text-[15px] md:text-base leading-relaxed`, in `muted` (the `TEXT` constant)
- **Small labels**: every eyebrow, tag, button label and small caption.
  `text-[12px] md:text-[13px] tracking-normal` in Inter (the `MONO` constant keeps its old name; sentence case, no monospace,
  rendered by `<Label>`).
- **Yellow hero card only**: `font-semibold tracking-[-0.045em]` for a bolder, playful H1.
- Section headings use a small label above a heading, e.g. `Measured stats` /
  "Coliving built around the work, not the trip."

## 3. Shape and spacing

- **Corners are slightly rounded.** Nothing is pill-shaped and nothing is fully square.
  - Buttons, inputs, arrows, small chips: `rounded-md` (6px)
  - Cards, photos, panels, tiles, the price card, the boarding pass, the board: `rounded-[12px]`
  - The yellow hero card and its photo: `rounded-[16px]`
  - Round shapes are kept only for avatars, dots and the photos cut into a circle.
- **No borders on cards or buttons.** Separate things with a `band` background
  or hairline rules between rows. Ruled lists (`Rows`, the stat rows, FAQ and link lists)
  are the only place to use lines.
- **No shadows** on buttons. The only shadows are on the boarding pass and the tilted
  gallery photos.
- Page padding: `px-6 md:px-12 lg:px-16` (`PAD`).
- Section rhythm: `py-20 md:py-28`. The hero sits close to the navbar (`pt-6`).
- Grid: 12 columns on desktop. A common split is a label in columns 1–5 and content in 6–12.

## 4. Components

All live in `coliving/renew.tsx` unless noted.

| Component | What it is |
| --- | --- |
| `Btn` | `rounded-md` Inter button. Variants: `dark` (orange primary, default), `light` (cream on photos), `outline` (white line on photos), `line` (brown line on light or yellow surfaces) |
| `Label` | Small sentence-case eyebrow |
| `Text` | Paragraphs in muted body type |
| `Rows` | Ruled list with a small orange square marker |
| `StatRows` | Numbers as ruled rows. Row 2 opens on `band` with a brown card, a big value and Apply |
| `CategoryList` | Icon, label and arrow rows. The second row is tinted |
| `Tiles` | Four colour tiles (orange, blue, brown, sage), each with a small tag, a big value, a title and a note |
| `PriceCard` | `band` section with a cream card: `$999/mo`, the included `Rows`, Apply, and the room photo |
| `RenewFaq` | Ruled FAQ. The first item is open, and `+` rotates when an item opens |
| `RenewLinks` | The "Keep exploring" ruled link grid. `LinkGrid` uses it on every content page |
| `CardHero` (`glossy.tsx`) | Yellow card with the H1 and buttons, beside a photo with a soft see-through triangle |
| `Statement` (`glossy.tsx`) | One big sentence across the page |
| `ShapedPhotos` / `ShapedSection` (`glossy.tsx`) | Three photos cut into a hexagon, a circle and a star, beside a heading and text |
| `ScatterStats` (`scatter-stats.tsx`) | A statement with underlined words, then big numbers on a diagonal, each on a hairline with a small label, around a glossy orange-and-brown CSS shape. The numbers count up and the shape turns as you scroll |
| `BoardingPass`, `DeparturesBoard` (`from-template.tsx`) | The from pages' ticket on the hero photo and the brown routes board |

## 5. Page templates

- **Coliving for …** (`template.tsx`): yellow `CardHero` → `Statement` (intro) → `ScatterStats`
  → `ShapedSection` (first section) → `CategoryList` → band with a sticky table of contents and
  the rest of the copy → `Tiles` → photo quote → `PriceCard` → `RenewFaq` → `RenewLinks`.
- **Coliving from …** (`from-template.tsx`): full-bleed cover photo with the `BoardingPass`
  → flights copy with the `DeparturesBoard` → `Tiles` → `ShapedSection` → band with numbered
  sections and photos in between → `PriceCard` → `RenewFaq` → `RenewLinks`.
- Copy always comes unchanged from `src/seo/landings.ts` (and `seo/extra`). Templates
  only arrange it.

## 6. Motion

- **GSAP + ScrollTrigger** for scroll-driven moments (`gsap` is a dependency).
- **Intro word reveal** (`IntroSection.tsx`): words start at 10% opacity, blurred and a little low.
  On scroll they fill in one by one to brown, then the key words turn orange.
  The section is pinned for `+=140%` on desktop and plays without pinning on mobile (`scrub: 0.6`).
- Respect `prefers-reduced-motion`: skip the animation and show the final state.
  Without JavaScript, the text renders in full.
- Hover: a small opacity change (`hover:opacity-85`) or a subtle `scale-105`. No glows.

## 7. Do and don't

Do:
- Start a section with a small label. One typeface only: Inter. No monospace, no caps.
- Use rules and bands to group content.
- Keep one orange moment per screen.
- Use real photos of the place.

Don't:
- Use pill buttons, outlines around cards, or coloured glow shadows.
- Use light (300) headings.
- Use yellow outside the hero card, or olive at all.
- Change the page copy to fit a layout.

## Where the system lives in code

Everything above is implemented once, in `src/design/`. Pages use these instead of hand-written classes and hex values.

- `src/design/tokens.ts`
  - `C`: every colour (`C.bg`, `C.band`, `C.text`, `C.muted`, `C.line`, `C.brown`, `C.orange`, `C.sun`, …). No raw hex or `hsl()` for brand colours in components.
  - `T`: type scale (`T.label`, `T.body`, `T.h2`, `T.display`).
  - `PAD`, `SECTION_Y`, `RADIUS`: spacing and corners.
- `src/design/ui.tsx`
  - `<Button variant size block href onClick>`: the only button. Variants: `primary` (orange), `secondary` (brown outline), `onDark` (white outline on photos and dark panels), `light` (white fill). Sizes: `sm` (navbar), `md`, `lg` (page CTAs). For a Next `<Link>` or a third-party button, use `buttonClass()` and `buttonStyle()`.
  - `<Eyebrow>`: small sentence-case label.
  - `<Chip>`: small filled tag ("Get in touch", "Most popular").
  - `<SectionHeading eyebrow title>`: eyebrow plus section heading.

The older helpers (`R`, `Btn`, `Label` in `coliving/renew.tsx`; `colors` in `blog/_components/format.ts`; `PILL` in `landingKit.tsx`) now read from these and are kept only as aliases.

## Scroll animation rule

A pinned ScrollTrigger (the homepage intro) adds space below it. It must set `refreshPriority: 1` and call `ScrollTrigger.sort(); ScrollTrigger.refresh();` after it is created. Otherwise every heading animation further down fires early, before the heading is on screen.

## The platform (signed-in app)

The member area and admin panel use the same system through the CSS tokens at
the top of `src/styles.css` (`--bg`, `--surface`, `--band`, `--text`, `--muted`,
`--border`, `--brown`, `--accent`). The sidebar is brown, the active item is a
cream tile with an orange icon, headings are regular weight with tight tracking,
nothing is bold, nothing is in caps, buttons are 6px and cards 12px. Dark mode
is warm brown, not grey. The sign-in screens sit on the footer brown with the
dot grid.
