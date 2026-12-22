# ADR-0003: Landing page as plain HTML/CSS in `site/`

Status: Accepted (human)
Date: 2026-12-21

## Context
The repo needs a public landing page, kept in the repo and deployed to GitHub Pages later.
The harness itself has zero npm dependencies. `docs/` holds internal agent docs that should not be published.

## Decision
- The page lives in `site/` (`index.html`, `styles.css`, assets next to them). Plain HTML and CSS, no build step,
  no framework, no npm dependencies; JavaScript only if a feature truly needs it.
- All links and assets are relative so the page works from the file system and under a Pages sub-path.
- Deployed by `.github/workflows/pages.yml`, which checks the links and uploads `site/` as the Pages artifact on every push to `main` that touches `site/`.

## Alternatives
- `docs/index.html` with "Deploy from branch /docs": no workflow, but publishes internal agent docs.
- Astro / 11ty: adds dependencies and a build for a one-page site.

## Consequences
- `design.ui_paths` = `site/**`; page changes need a design in `docs/design/`.
- The quality gate gets a check that `site/` links resolve (added by an implementer task).
