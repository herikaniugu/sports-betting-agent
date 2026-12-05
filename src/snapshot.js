let lastUpdatedAt = null;
let dataBusy = false;
let snapshotSignature = null;

const AUTO_INTERVAL_MS = 60 * 1000;
let autoTimer = null;

function setDataStatus(text, mode) {
  els.dataStatusText.textContent = text;
  els.dataStatus.title = text;
  els.dataStatus.classList.toggle('error', mode === 'error');
}

function relativeTime(timestamp) {
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 60) return seconds + (seconds === 1 ? ' second ago' : ' seconds ago');
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return minutes + (minutes === 1 ? ' minute ago' : ' minutes ago');
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + (hours === 1 ? ' hour ago' : ' hours ago');
  const days = Math.floor(hours / 24);
  return days + (days === 1 ? ' day ago' : ' days ago');
}

function isValidMatch(match) {
  if (!match || !Number.isFinite(Number(match.id)) || typeof match.home !== 'string' || typeof match.away !== 'string' || typeof match.time !== 'string') return false;
  if (!Array.isArray(match.odds) || match.odds.length < 2 || match.odds.some(value => !Number.isFinite(Number(value)) || Number(value) <= 0)) return false;
  if (match.noOu) return true;
  return [match.ou, match.over, match.under].every(value => Number.isFinite(Number(value)) && Number(value) > 0);
}

async function fetchSnapshot() {
  const response = await fetch('/api/data', { cache: 'no-store' });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok || typeof result.updatedAt !== 'string' || !Array.isArray(result.matches)) {
    throw new Error('Invalid API snapshot');
  }
  const matches = result.matches.filter(isValidMatch);
  if (result.matches.length && !matches.length) throw new Error('Invalid API snapshot');
  return { ...result, matches };
}

function applySnapshot(next) {
  MATCHES = next.matches;
  initLeagues();
  renderAll();
}

async function applyFreshData() {
  if (dataBusy) return;
  dataBusy = true;
  setDataStatus('Auto · updating…');
  try {
    const snapshot = await fetchSnapshot();
    if (!snapshot.matches.length && MATCHES.length) throw new Error('Empty API snapshot');
    if (snapshot.updatedAt !== snapshotSignature) {
      snapshotSignature = snapshot.updatedAt;
      applySnapshot(snapshot);
    }
    lastUpdatedAt = Date.parse(snapshot.updatedAt) || Date.now();
    els.dataStatus.classList.remove('error');
  } catch {
    setDataStatus('Auto · update failed', 'error');
  } finally {
    dataBusy = false;
    refreshLastUpdated();
  }
}

function refreshLastUpdated() {
  updateAdvisorHeader();
  if (!lastUpdatedAt || dataBusy || els.dataStatus.classList.contains('error')) return;
  setDataStatus('Auto · last updated ' + relativeTime(lastUpdatedAt));
}

function startAuto() {
  clearInterval(autoTimer);
  autoTimer = setInterval(applyFreshData, AUTO_INTERVAL_MS);
}

async function bootstrap() {
  const started = Date.now();
  els.splashText.textContent = 'Loading latest odds…';
  setDataStatus('Auto · loading');
  await applyFreshData();
  startAuto();
  setTimeout(() => { els.splash.hidden = true; }, Math.max(0, 350 - (Date.now() - started)));
}

setInterval(refreshLastUpdated, 1000);
