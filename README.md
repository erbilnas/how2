# how2

Interactive self-hosted setup guides at [how2.erbilnas.com](https://how2.erbilnas.com).

The site is a Nuxt 4 app. Each public guide is a typed definition under `data/guides/`. Live guides are `/jellyfin-nzb`, `/teslamate`, and `/home-assistant`. Adding a future guide such as `/self-hosted-ai` means adding `data/guides/<slug>.ts` and registering it in `data/guides/index.ts`. Layout, path selection, checklists, progress, glossary tooltips, highlighted code, flow diagrams, and the cost calculator stay shared.

## Local development

```bash
bun install
bun run dev
```

## Checks

```bash
bun run lint
bun test
bun run typecheck
bun run build
```

`bun run lint` fails if Turkish guide copy contains an em dash or en dash, or if guide files contain personal hosts, IP addresses, or secret-shaped assignments.

## Deploy

Coolify can build the included `Dockerfile`. The runtime listens on `0.0.0.0:3000` and exposes a health check at `/`.

Set `NUXT_PUBLIC_SITE_URL=https://how2.erbilnas.com` in production so canonical and Open Graph URLs stay correct.

## Content rules

- Reader-facing copy is Turkish.
- Do not publish personal hostnames, IP addresses, custom ports, passwords, API keys, or tokens.
- Use placeholders such as `<kullanici>`, `<sunucu-ip>`, and `news.<saglayici>.com`.
