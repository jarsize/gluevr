# TECHNICAL — gluevr.com

## What it is
Static one-page project site for **GlueVR**, a hands-free brick building guide Lens for Snap Spectacles (Devpost: Learn AR with SPECS, Round 2, Dec 2026).

## Stack
- One file: `index.html` (inline CSS, no JS, no build step, no tracking, no external requests).
- Favicon is an inline SVG emoji. No images to host.
- Cost target: $0.00.

## Hosting (suggested, matches other sites)
- Cloudflare Pages (free): upload the `site/` folder or connect the GitHub repo with output directory `site`.
- Custom domain: `gluevr.com` (canonical). `www.gluevr.com` → 301 redirect to `https://gluevr.com`.
- HTTPS: Cloudflare automatic.

## Contact
- Public contact address: `go@gluevr.com` (mailto links only; no form backend).
- Email routing for go@gluevr.com must be set up separately (for example Cloudflare Email Routing to a personal inbox).

## Placeholders to fill before launch
- `#video-link`: public YouTube demo URL (or swap in an iframe embed).
- `#repo-link`: public GitHub repo URL.
- `#devpost-link`: Devpost project URL.
- `#competition-link`: Learn AR with SPECS Round 2 Devpost hackathon page URL.

## Content rules
- Never use the LEGO name, logo, or branded brick images. Say "brick building" or "building bricks".
- Only claim features in the submitted build: six-step Rocket, Placed stand-in for recognition, Car/Bridge coming soon.

## Updates
- 2026-12-07: first version (renamed project from Brick Build Buddy to GlueVR).
