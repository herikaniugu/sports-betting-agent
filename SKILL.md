---
name: sports-betting-agent
description: Use when maintaining the Sports Betting - AI Agent demo under C:\Agents\Build\Betting\Sports, including the /api/data live snapshot, filters, updates, layout, and verification.
---

# Sports Betting - AI Agent

## Purpose
Maintain a compact demo-only dashboard for public SportyBet multi-sport odds. The app separates today and live events, derives model probabilities, highlights picks, and shows a local betslip. The page title is `Sports Betting Agent - Free Parlay Builder`; the splash and small-screen sidebar keep the text-only `SPORTS BETTING AGENT` mark while the topbar uses a small inline SVG `brand-logo` plus that text mark above `640px`.

## Boundaries
- Demo only. The app itself never places wagers; external Playwright MCP placement is described only in exported slip data and requires explicit user confirmation.
- The app itself never places wagers; in-app external links are `Bet on site` and WhatsApp, both hardcoded HTTPS with `rel="noopener noreferrer"`.
- `Copy betslip data` appears only when the slip is not empty. It exports slip data with an external Playwright MCP hint that prepares the slip, requires explicit confirmation, clicks `Place Bet` and `Confirm`, records the booking code, then continues to the next betslip; pasted JSON objects are treated as separate betslips.
- No balances, promotions, authentication, payments, private data scraping, runtime framework, or database.
- Local minification is only for generating deploy assets; Vercel performs no build.
- Bet Advisor speaks as a market analyst, avoids demo disclaimers in visible copy, and gives FAQ-style answers, betslip summaries, and plans from the current snapshot; it places no wagers.
- Donate dialog states the software is part of the free software community, names Heri Kaniugu, offers `5 USDT`, `10 USDT`, `1000 TSHS`, and `5000 TSHS` presets plus a custom amount field, and shows M-Pesa `0764181161`, Mixx by Yas `0670929342`, and Binance Pay ID `61934534` with copy actions; it does not process payments.
- Keep the preview server on port `8765`.

## Files
- `server.js`: local static server plus the only data endpoint, `GET /api/data`.
- `api/data.js`: Vercel function that returns a fresh snapshot with a 15-second CDN cache.
- `api/_scrape.js`: shared scraper used by `/api/data`; no filesystem writes or root-module imports.
- `vercel.json`: forces Vercel's Other preset with `framework: null`, skips the build command, serves the root directory, configures `/api/data`, blocks source paths, and adds security headers.
- `.vercelignore`: keeps server, source, docs, minifier tooling, manifest files, and `data.js` out of the Vercel deployment.
- `assets/app.min.js`: minified classic-script bundle generated from `src/*.js`; no source map.
- `assets/styles.min.css`: minified stylesheet generated from `styles.css`; no source map.
- `build.js`: regenerates both deploy assets from local npm devDependencies with `npm run build:local`.
- `package.json`: pins local minifier devDependencies and exposes `npm run build:local`; it is excluded from Vercel.
- `robots.txt`: disallows indexing; `index.html` also sends `noindex,nofollow,noarchive`.
- `LICENSE`: proprietary ownership and no-copy terms.
- `data.js`: intentionally empty placeholder; it is not loaded by the page and not used for data.
- `index.html`: app shell, toolbar, sidebar, matches, insights, betslip, stats and donate dialogs.
- `favicon.svg`: minimal flat black circle with a white italic `S`.
- `styles.css`: design tokens, sticky document-scroller layout, responsive drawers, advisor modal/chat-panel modes.
- `src/core.js`: state, element refs, empty `MATCHES` initializer, formatting, HTML escaping.
- `src/model.js`: odds conversion, Poisson model, groups, filters, parlay and split combinations.
- `src/render.js`: matches, picks, parlays, splits, betslip, stats, clipboard JSON export, and shared render helpers.
- `src/events.js`: filter, tab, match, betslip, clipboard, and drawer listeners.
- `src/snapshot.js`: API-only bootstrap, snapshot validation, status label, 60-second auto refresh.
- `src/advisor.js`: Bet Advisor answers, thread, dialog modes, listeners.
- `src/donate.js`: Donate dialog, presets, custom amount, copy actions.
- `src/main.js`: initial render, sticky-height sync, bootstrap call.
- `DESIGN.md`: current-state architecture and UI design.
- `SKILL.md`: this operating guide.

## Data sources
The scraper fetches all sidebar sports: Football (`sr:sport:1`), Basketball (`sr:sport:2`), Tennis (`sr:sport:5`), eFootball (`sr:sport:137`), Table Tennis (`sr:sport:20`), and Cricket (`sr:sport:21`). Table Tennis and Cricket map to `Other`.

### Upcoming events
Pattern:

```text
https://www.sportybet.com/api/tz/factsCenter/pcUpcomingEvents?sportId=<id>&marketId=<ids>&pageSize=100&pageNum=1&todayGames=true&timeline=<value>
```

Football example:

```text
https://www.sportybet.com/api/tz/factsCenter/pcUpcomingEvents?sportId=sr%3Asport%3A1&marketId=1%2C18%2C10%2C29%2C11%2C26%2C36%2C14%2C60100&pageSize=100&pageNum=1&todayGames=true&timeline=6.4
```

Referer pattern: `https://www.sportybet.com/tz/sport/<slug>/today`

### Live events
Pattern:

```text
https://www.sportybet.com/api/tz/factsCenter/liveOrPrematchEvents?sportId=<id>
```

Football example:

```text
https://www.sportybet.com/api/tz/factsCenter/liveOrPrematchEvents?sportId=sr%3Asport%3A1
```

Referer pattern: `https://www.sportybet.com/tz/sport/<slug>/live_list/`

### Required request headers
- `accept: */*`
- `accept-language: en`
- `clientid: web`
- `content-type: application/x-www-form-urlencoded; charset=UTF-8`
- `operid: 2`
- `platform: web`
- `referer`: matching referer above
- `sec-ch-ua: "Chromium";v="159", "Not/A)Brand";v="8"`
- `sec-ch-ua-mobile: ?0`
- `sec-ch-ua-platform: "Windows"`
- `user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36`

Each request has a 6-second timeout. Sports are fetched together with `Promise.allSettled`; one failing sport does not fail the whole snapshot.

## Only data endpoint
`GET /api/data` fetches all configured sports in parallel and returns:

```json
{
  "ok": true,
  "updatedAt": "<ISO timestamp>",
  "matches": [],
  "total": 0,
  "scraped": 0,
  "live": 0,
  "bySport": []
}
```

Vercel sends `Cache-Control: public, s-maxage=15, must-revalidate`. The local server sends `no-store`.

No other data endpoints exist. There is no bootstrap endpoint, status endpoint, update endpoint, data-file reload, scheduled workflow, or generated snapshot write.

## Fetch lifecycle
- `index.html` loads only `assets/app.min.js`; it does not load `data.js`.
- `src/core.js` initializes `MATCHES` as an empty array.
- `src/main.js` renders the empty shell, then calls `bootstrap()`.
- `src/snapshot.js` keeps the splash visible and sets status to `Auto · loading`.
- `bootstrap()` awaits the first `GET /api/data` before hiding the splash.
- The first response replaces `MATCHES`, rebuilds league filters, and rerenders.
- `setInterval` calls `/api/data` every `15 * 1000` ms after bootstrap.
- The status label always starts with `Auto`.
- If a refresh fails, status becomes `Auto · update failed`; the next 60-second retry continues.
- `file://` is not supported because the only fetch path is same-origin `/api/data`.

## Mapping rules
- Upcoming events: `payload.data.tournaments[].events[]`, phase `today`.
- Live events: `payload.data[].events[]`, phase `live`.
- League: tournament or live group `name`.
- ID: numeric `gameId`, falling back to digits from `eventId`.
- Time: `estimateStartTime` shifted by UTC+3 and formatted `HH:MM`.
- Teams: `homeTeamName` and `awayTeamName`.
- Primary odds prefer Winner incl. overtime (`id === '219'`), then Winner (`id === '186'`), then 1X2 (`id === '1'`). Keep `Draw` only when that market has it; otherwise store two-way `Home`/`Away` odds.
- Double chance market `id === '10'` is not stored; the client uses only primary 1X2 or two-way odds.
- Over/Under: market `id === '18'` or `name === 'Over/Under'`, line closest to `2.5`.
- Missing Over/Under odds set `noOu: true` and omit `ou`, `over`, and `under`.
- Live rows add `live: true`, `minute` from `playedSeconds`, `status` from `matchStatus`, and `score` from `setScore` or the last `gameScore`.
- Duplicate key is `id|sport|phase`.
- Do not emit unused fields such as `period`.

## App state
- `minOdds: 1.1`
- `minProb: 75`
- `league: 'all'`
- `sport: 'Football'`
- `phase: 'today'`
- `market: '3way'`
- `betMode: 'multiple'`
- `maxFolds: 10`
- `maxShuffles: 3`
- `insightTab: 'picks'`

The Over / Under tab hides matches without O/U lines. In the 3 Way / 2 Way tab, two-way sports rows add an empty draw cell so Home and Away align under the 1 and 2 columns.

The insights column switches between `Picks`, `Split Bets`, and `Auto` tabs. Picks and folds require both `odds >= minOdds` and `prob * 100 >= minProb`. The toolbar has a `Folds` select with options `2-30`, default `10`; it caps displayed picks, fold odds, `Add folds`, the number of picks split across Split Bets, and the leg count of generated betslips. The Auto tab's `Betslip Generator` panel has a `Max shuffles` select with options `2-5`, default `3`, which caps how many shuffled betslips are shown. It shuffles all qualifying bets (every market line meeting the odds/probability filters, one leg per match) into that many distinct betslips with Folds legs each, shows an `X% hit probability` label from normalized market probabilities, and loads a chosen betslip into the multiple betslip. Generated slips stay stable until the qualifying pool, Folds, or Max shuffles changes, and `Add` loads the displayed slip. Each pick has an `Add` button after `Stats`; it hides once that line is in the betslip and reappears when the line is removed there.

The Split Bets tab always builds two splits and has no split-count input. The same number of top picks as the Picks tab are split in order into two even groups, so 12 picks produce `a+b+c+d+e+f` and `g+h+i+j+k+l`; two splits need at least four qualifying picks. Each row shows total odds as the product of its leg odds (with the multiplication in a tooltip), a hit probability matching the betslip's Multiple-mode product, and loads that split into the multiple-mode betslip using the shared stake.

A betslip entry is unique by match ID, market, and selection. Clicking the same line again refreshes its odds/probability instead of adding a duplicate; `Add folds` also skips repeated keys. The betslip opens in Multiple mode. Totals start with a `Hit Probability` label from stored market probabilities: average in Single mode, all-leg product in Multiple mode, and at-least-all-but-one probability in System mode.

## Workflow
1. Read existing files before editing and preserve the vanilla stack.
2. For endpoint changes, inspect browser network payloads without loading large JSON bodies into context.
3. Change `api/_scrape.js` for upstream fetching or mapping; change `src/snapshot.js` for refresh behavior.
4. Run `npm run build:local` after any `src/*.js` or `styles.css` edit, then commit the regenerated `assets/` files.
5. Restart the local server after server-side edits.
6. Verify `GET /api/data` returns `ok: true`.
7. Reload the browser with a fresh query string.
8. Verify filters, odds selection, betslip, split bets, stats dialog, Bet Advisor summaries and plans, auto update, and mobile drawers.
9. Run syntax and ID checks.

## Verification
- Confirm port `8765` is listening.
- `curl.exe -sS "http://127.0.0.1:8765/api/data"` must return `ok: true`.
- `node --check "C:\Agents\Build\Betting\Sports\server.js"`
- `node --check "C:\Agents\Build\Betting\Sports\api\data.js"`
- `node --check "C:\Agents\Build\Betting\Sports\api\_scrape.js"`
- `Get-ChildItem "C:\Agents\Build\Betting\Sports\src\*.js" | ForEach-Object { node --check $_.FullName }`
- Run an HTML ID versus `getElementById` consistency check.
- Browser console errors at `error` level must be zero.
- First load must show the splash, then `Auto · last updated ...` after the first `/api/data` response.
- Network must show repeated `/api/data` requests every 60 seconds and no `data.js`, `/api/bootstrap`, `/api/status`, `/api/update-data`, or `/api/last-update` requests.
- Security checks: `GET /server.js`, `/api/_scrape.js`, `/src/core.js`, `/SKILL.md`, `/DESIGN.md`, `/data.js`, and `/.github/...` must return `404`; `POST` to a static file must return `405`.
- Confirm no secret-like strings exist in source files and no `.playwright-mcp` artifacts remain.
- Donate dialog must open, show four amount presets, show all three payment IDs, and copy each value.
- Bet Advisor must open, answer quick questions, scroll new answers into view, recalculate after bets change, and show today's stake/return summary. At `<=1000px` it must be a full-screen modal dialog; above `1000px` it must be a non-modal left-side chat panel beside the filters.
- Keyboard checks: `Escape` closes the active drawer or dialog; drawers trap `Tab` and restore focus to the trigger; insight and market tabs support `Left`, `Right`, `Home`, and `End`; focus rings stay visible.
- Check no horizontal overflow at `320`, `390`, `641`, `700`, `900`, `1024`, `1280`, and `1440` widths.

## Visual conventions
Use the existing document-scroller/sticky layout and design tokens in `styles.css`; see `DESIGN.md` for structure. Keep the text-only `SPORTS BETTING AGENT` splash mark, the small-screen sidebar mark, and the topbar text mark above `640px` beside a small inline SVG `brand-logo`; use no emojis and no betting UI beyond the local betslip, `Copy betslip data`, `Bet on site`, and WhatsApp link. Sticky offsets come from `syncStickyHeights()`; drawers appear at `<=1000px`.

## Security
- The local server binds to `127.0.0.1` only and allowlists `index.html`, `favicon.svg`, `robots.txt`, and the two minified deploy assets.
- Hidden files, docs, scraper/server source, `data.js`, and unknown paths return `404`; unsupported methods return `405`.
- Local server and Vercel set `nosniff`, `no-referrer`, `DENY` framing, `Permissions-Policy`, and a strict same-origin CSP with `upgrade-insecure-requests`.
- Scraped fields are HTML-escaped before `innerHTML`; malformed match rows are dropped before render; no `eval` or `new Function` is used.
- API failures return a generic error message to clients while details are logged server-side.
- No secrets are stored in the project, and no scheduled workflow exists.

## Caveats
- SportyBet API shapes and headers can change without notice.
- Minimal requests can return CloudFront `403`; use the browser-like headers above.
- Live counts and snapshot timestamps change constantly; do not assert exact counts.
- CDN caching is approximate; `s-maxage=15` means the cached response can be up to 15 seconds old.
- Vercel function timeouts can fail during upstream slowness; the UI keeps retrying every 60 seconds.
- `file://` cannot fetch `/api/data`; use the local server or Vercel.
- Allow a `ResizeObserver` tick or reload before asserting sticky offsets after a viewport change.
- Model probabilities are heuristic diagnostics, not guarantees.
