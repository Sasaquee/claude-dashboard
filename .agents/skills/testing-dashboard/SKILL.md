---
name: testing-dashboard
description: Test the claude-dashboard static site (Opus vs Sonnet comparison) end-to-end. Use when verifying UI, charts, calculator, table search/export, or theme changes.
---

# Testing claude-dashboard

Static site: pure `index.html` + `styles.css` + `scripts.js` + Chart.js via CDN. No build step. GitHub Pages serves `main` root → https://sasaquee.github.io/claude-dashboard/.

## Serve locally
```bash
cd <repo> && python3 -m http.server 8099
# open http://127.0.0.1:8099/index.html
```
Validate JS syntax quickly: `node --check scripts.js`.

## What to verify (golden path)
1. Page loads with NO console errors (a `favicon.ico 404` is expected/harmless — there is no favicon).
2. Hero metrics + stat cards populate (count-up). If they are blank, `init()` threw — check the console.
3. All 6 charts render with data (radar, custos bar, métricas detalhadas bar, latência line, precisão doughnut, cognitivo polar).
4. Calculadora de custo recomputes live when inputs change (Opus $15/$75, Sonnet $3/$15 per 1M tok).
5. Table search filters rows; category filter buttons work; CSV export downloads `claude-comparacao.csv` (header + rows).
6. Theme toggle switches light/dark AND re-themes charts.

## Known pitfall — Chart.js re-theming
When updating chart colors on theme change, do NOT reassign Chart.js option containers to themselves (e.g. `chart.options.plugins = chart.options.plugins || {}`). `chart.options` is a resolver proxy; reassigning a read value back creates a circular reference → "Maximum call stack size exceeded" and "startsWith is not a function", which aborts `init()` and leaves values blank. Instead mutate the plain `chart.config.options` object via a safe deep-setter (only creating fresh `{}` when a path segment is missing) and then call `chart.update('none')`.

## Testing tips
- All UI text is pt-BR.
- The `data-count-to` count-up values are set by JS on scroll into view; if blank, JS crashed earlier.
- No secrets/logins required — fully static, local.

## Devin Secrets Needed
None.
