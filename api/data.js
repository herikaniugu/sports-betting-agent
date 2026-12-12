const { collectSnapshot } = require('./_scrape');

let lastSnapshot = null;

function send(res, status, value, cacheControl) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', cacheControl || 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  res.end(JSON.stringify(value));
}

function payload(snapshot, stale) {
  return {
    ok: true,
    updatedAt: snapshot.updatedAt,
    matches: snapshot.matches,
    total: snapshot.matches.length,
    scraped: snapshot.scraped,
    live: snapshot.live,
    bySport: snapshot.bySport,
    stale: Boolean(stale)
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    send(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }
  try {
    const snapshot = await collectSnapshot(lastSnapshot ? lastSnapshot.matches : []);
    lastSnapshot = snapshot;
    send(res, 200, payload(snapshot, false), 'public, s-maxage=15, stale-while-revalidate=60');
  } catch (error) {
    console.error('Snapshot failed:', error);
    if (lastSnapshot && lastSnapshot.matches.length) {
      send(res, 200, payload(lastSnapshot, true), 'no-store');
      return;
    }
    send(res, 500, { ok: false, error: 'Unable to load odds' });
  }
};
