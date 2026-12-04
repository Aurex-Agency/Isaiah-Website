# Aurex Status — Isaiah Ball Personal Brand Website

Last updated: 2026-12-04

## Added 2026-12-04: live-domain readiness (`isaiahball.com`)

Kalob connected `isaiahball.com` in Vercel and asked for whatever the site needed to be ready on it.

**Domain (checked, no change needed):** `isaiahball.com` is the production domain and `www` 308-redirects to it. Both are verified with valid DNS (GoDaddy nameservers) and HTTP→HTTPS works. Vercel recommends a second apex A record, `216.150.16.1` next to the existing `216.150.1.1`. It isn't required but adds redundancy. `metadataBase` already pointed at `https://isaiahball.com`, now in `src/lib/site.ts` (`SITE_URL`, `CONTACT_EMAIL`).

**Fixed:**

- **Inquiry form silently dropped every submission.** It showed "Your inquiry is in" while only logging server-side. `src/app/actions.ts` now emails each inquiry through Resend's REST API (no new dependency), with `reply_to` set to the sender. If delivery isn't configured or fails, the visitor sees a "send it by email" step with their message pre-filled in a `mailto:` link plus the plain address, and the inquiry is logged. Nothing is lost silently. Also added: a honeypot field, length caps, and keeping typed values after a validation error (React 19 resets uncontrolled fields after every form action, so one missed field used to wipe the whole form).
- **Fabricated metrics were live.** Engagement (8.4%) and 30-Day Views (428K) were demo values shown on the site with a "placeholder demo values" disclaimer. Removed both and the disclaimer. Follower counts (updated 2026-09-24) remain. Add verified metrics back in `social-presence.tsx`.
- **Share previews were broken.** The OG image was the raw 9 MB, 3398×4702 photo (over Facebook's 8 MB and X's 5 MB limits) with wrong declared dimensions. Now 1200×630 JPEGs (~80 KB) via the `opengraph-image.jpg` file convention: home (Look 01 seated portrait) and `/links` (Look 03 columns), each with alt text, plus `twitter:card` `summary_large_image`.
- **Default Next.js favicon.** Replaced with an "IB" Fraunces monogram (paper on ink): `favicon.ico` (16/32/48), `icon.png` (512), and `apple-icon.png` (180).
- **No `robots.txt` / `sitemap.xml`** (both 404'd on the live domain). Added `src/app/robots.ts` and `src/app/sitemap.ts` (`/`, `/links`). Added a homepage canonical (`/`).
- `/links` ambient background image now loads eagerly. Next flagged it as the LCP element, and it's only a 96px image.

**Verified:** typecheck, lint, build (all routes static, incl. robots/sitemap/OG/icons). Playwright smoke + axe on `/` and `/links`, desktop + mobile: 8/8 pass. Form tested in a real browser against `next start`: validation error keeps all four fields, the no-key path shows the mailto fallback with the message pre-filled, the honeypot path shows success without sending, and a rejected key (real Resend API, 401) falls back correctly. Zero console errors, zero horizontal overflow on Social Presence at 1440/390.

**To turn on email delivery (needs account access, not code):**

1. Create a Resend account and add the domain `isaiahball.com`. Add the DNS records Resend shows at GoDaddy (the domain's DNS host).
2. Create an API key and add it in Vercel → isaiah-website → Settings → Environment Variables as `RESEND_API_KEY` (Production).
3. Redeploy. Optional: `INQUIRY_TO_EMAIL` (default `isaiahball2020@gmail.com`) and `INQUIRY_FROM_EMAIL` (default `Isaiah Ball Website <inquiries@isaiahball.com>`).

Until then, the form hands visitors a pre-filled email rather than pretending to send.

## Added 2026-11-25: link-in-bio page (`/links`)

Requested directly by the client lead: a standalone, mobile-first link-in-bio page for Isaiah's Instagram and TikTok bios. Lives at `/links`, separate from the homepage (no shared header/footer), so it can ship independently of the homepage review gate.

- **Content:** a "Collab With Me" card (opens a pre-filled email to `isaiahball2020@gmail.com` with subject and a short brief template: name, brand, project type, details, timeline, budget), a one-tap "Copy" fallback for in-app browsers or devices with no mail app, and Instagram (`@_.isaiahball`) / TikTok (`@_isaiahball`) tiles. All editable at the top of `src/components/links/link-in-bio.tsx`.
- **Design:** Look 03 hero (after-dark columns) dissolving into an ambient, blurred copy of the same photo, so the palette comes from the image. Same type system as the homepage (Fraunces/Inter, ink/paper/rust).
- **Motion:** photo settle, letter-by-letter name reveal, staggered card rise, a periodic light sweep on the collab card, hover fill-wipe on social tiles. Under `prefers-reduced-motion`, a CSS rule pins everything to its final state at first paint (verified frame by frame).
- **Verified:** typecheck, lint, build (static), Playwright smoke + axe on `/` and `/links` (now in the default `AUREX_TEST_ROUTES`), plus axe on the settled, copied, and hover states. One contrast failure caught and fixed (collab card label `ink/60` → `ink/70`). All three links visible without scrolling at 390×700 (typical Instagram in-app browser).
- **Open:** the production domain is still the `isaiahball.com` placeholder; the bio link becomes `<domain>/links` once the domain is set. No "full portfolio" link yet, since the homepage still shows demo metrics. Adding one is a one-line change once it launches.

## Current phase

**Mobile experience and mobile art-direction pass is complete and verified.** Desktop is approved as the baseline and was intentionally not redesigned — the only shared-component change was scoped to a genuine mobile-caused bug (see below) and gated so it doesn't visually affect desktop. **Stopping here for human + ChatGPT mobile visual review.** No additional pages or launch work has been started.

## What changed this pass

**1. "What Isaiah Creates" rebuilt from scratch for mobile.** The prior mobile fallback (a fast, non-sticky pass-through of the desktop list) is gone. Mobile now gets its own sticky scroll sequence, sharing the same 300vh-of-scroll section and underlying scroll-tracking as desktop but with an entirely different mobile-specific layout: eyebrow at top, the single active capability's number and title dominant in the center (masked vertical transition between capabilities, not a receding list), a matching photo wiping in via `clip-path` below, and a description plus "01 / 04"-style progress rail at the bottom. Desktop's markup is untouched, sitting in its own `hidden sm:flex` branch alongside the new `sm:hidden` mobile branch.

**2. Full mobile image-by-image crop audit performed directly**, not assumed. Every Look, the mid-page CTAs, Social Presence, and the inquiry finale portrait were inspected at 390×844, 393×852, and 430×932 using precise scroll-position math (learned from a false-positive earlier in this project: `scrollIntoViewIfNeeded` on tall sections misrepresents crops — see prior status entries). Result: every composition already reads as intentional — full heads, faces, and key styling visible throughout, environmental context preserved in Looks 03/04/06, the Look 05 print-mat treatment intact. No object-position or aspect-ratio overrides were needed; the crops established in earlier passes hold up at all three widths.

**3. Social Presence metrics enlarged on mobile.** Previously the two stats per platform sat side-by-side at the same size used on desktop — reads as compressed on a narrow screen. Mobile now stacks them vertically at `text-6xl`, giving the numbers real presence, while desktop's side-by-side layout at its existing size is unchanged.

**4. Touch interactions verified, not just assumed safe.** Tapped the primary CTA and an image directly in a real touch-emulated browser context: navigation works, and no hover effect gets visually "stuck" after a tap (Motion's `whileHover` and the CSS `group-hover` underline/arrow treatments correctly don't trigger on touch, since neither uses touch events to simulate hover).

## A real bug found and fixed during verification

**Horizontal page overflow on mobile**, caused by Look 06's edge-reveal images (the `direction="left"`/`"right"` entrance added in the previous pass). Root cause: `RevealImage` applied the entrance `transform` and `overflow-hidden` to the _same_ element — moving a box does not cause its own `overflow-hidden` to contain that same movement, since the clip boundary moves with it. The element's initial `-56px` offset was pushing 36px past the viewport edge with nothing upstream to clip it, confirmed directly via `getBoundingClientRect()` on the live DOM. Fixed by splitting `RevealImage` into a stable, never-transformed outer wrapper (owns `overflow-hidden` and the sizing) with the animated entrance moved to an inner `absolute inset-0` layer — the transform is now reliably contained regardless of offset direction or magnitude. Verified zero horizontal overflow (`scrollWidth === clientWidth`) at all three mobile widths, laptop, and desktop after the fix, and confirmed the edge-reveal effect itself still looks and behaves identically once settled.

**Also caught:** a second WCAG AA contrast failure, this time on the new mobile "What Isaiah Creates" progress counter ("01 / 04") — it used `text-ink/55`, a value calibrated in an earlier pass for light-on-dark text, applied here to dark-on-_light_ (paper background) text where it measured 3.79:1 against the 4.5:1 minimum. Bumped to `/70`, matching the other ink-on-paper labels already established in this section. Re-verified clean with axe.

**Re-confirmed the reduced-motion sync fix still holds** for the new mobile-specific markup — checked the mobile title text, progress counter, and image clip states together at five scroll checkpoints in `reducedMotion: 'reduce'` mode; all three stayed perfectly synchronized throughout, zero console errors.

## Verification completed

Run directly against the implementation, not just inspected:

- `npm run typecheck` — pass
- `npm run lint` — pass, no warnings
- `npm run test` (Playwright smoke + `@axe-core` WCAG 2.2 AA, desktop + mobile) — 4/4 pass (one real contrast failure caught and fixed, see above)
- `npm run build` — pass, static homepage
- `npm run start` (production server) — HTTP 200, zero console errors across desktop 1440px, laptop 1280px, mobile 390/393/430px, and mobile `reducedMotion: 'reduce'`
- Horizontal overflow explicitly checked (`document.documentElement.scrollWidth` vs `clientWidth`) at all five of the above — zero overflow anywhere after the fix
- Mobile sticky "What Isaiah Creates" sequence scrolled through continuously (not discrete jumps) in both normal and reduced-motion modes on mobile viewport — clean entry, clean release, no trapping, no stuck states
- Full per-Look, per-width mobile crop audit (see above) — no real issues found
- Touch tap interactions verified directly in a touch-emulated context — CTA navigation works, no stuck hover states
- Social links and anchor navigation re-verified on mobile

No known open bugs.

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + React 19, npm, `motion` for animation, Vercel hosting target. No CMS, no ecommerce, no auth.

## Open decisions

**Information needed from Isaiah before Social Presence can carry real metrics** (unchanged — demo values remain in place for design review only):

- Instagram follower count
- TikTok follower count
- Engagement rate, if available
- Monthly or recent view counts, if available
- Audience demographics, if he can provide them

Demo values (12.8K / 8.4% / 6.2K / 428K) populate `social-presence.tsx`'s `PLATFORMS` data, clearly commented as demo-only, with an on-page disclaimer. Replace with verified numbers directly in that file before launch.

**Carried over from prior status:**

- Email delivery: code done (Resend). Needs `RESEND_API_KEY` in Vercel plus domain verification in Resend. See the 2026-12-04 entry.
- Production domain: resolved, `isaiahball.com` is live (2026-12-04).
- Repo carries ~123MB of full-resolution images in git history — still a launch-readiness item
- Single-page vs. dedicated Inquiry page — still assumes single-page

## Next recommended action

**Human + ChatGPT mobile visual review.**

Do not begin additional pages or launch-readiness work (domain, email delivery, redirects, analytics, final SEO pass, or replacing demo social metrics with real ones) until that review is complete.
