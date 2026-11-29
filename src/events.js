document.addEventListener('input', event => {
  if (event.target.matches('input[type="range"]')) syncRangeFill(event.target);
});

let copyFeedbackTimer = null;

els.minOdds.addEventListener('input', event => {
  state.minOdds = Number(event.target.value);
  els.minOddsValue.textContent = dec(state.minOdds);
  renderMatches();
  renderPicks();
});

els.minProb.addEventListener('input', event => {
  state.minProb = Number(event.target.value);
  els.minProbValue.textContent = state.minProb + '%';
  renderMatches();
  renderPicks();
});

els.maxFolds.addEventListener('input', () => {
  state.maxFolds = els.maxFolds.value;
  renderPicks();
});

els.maxFolds.addEventListener('change', () => {
  state.maxFolds = foldLimit();
  els.maxFolds.value = state.maxFolds;
  renderPicks();
});

document.querySelectorAll('[data-insight-tab]').forEach(button => {
  button.addEventListener('click', () => setInsightTab(button.dataset.insightTab));
});

els.parlayLegs.addEventListener('input', event => {
  state.parlayLegs = event.target.value;
  renderParlays();
});

els.parlayLegs.addEventListener('change', () => {
  state.parlayLegs = parlayLegCount();
  els.parlayLegs.value = state.parlayLegs;
  renderParlays();
});

els.splitSize.addEventListener('input', event => {
  state.splitSize = event.target.value;
  renderSplits();
});

els.splitSize.addEventListener('change', () => {
  state.splitSize = splitSize();
  els.splitSize.value = state.splitSize;
  renderSplits();
});

function handleAdjustInput(event) {
  const input = event.target.closest('[data-adjust]');
  if (!input) return;
  const key = input.dataset.adjust;
  state.modelAdjust[key] = Number(input.value);
  if (els.statsDialog.open) {
    const match = currentMatch();
    const pick = highProbabilityMatches().find(item => item.match.id === match.id);
    if (pick) {
      els.statsDialogBody.innerHTML = statsMarkup(match, modelFor(match), pick, true);
      els.statsDialogBody.querySelectorAll('input[type="range"]').forEach(syncRangeFill);
    }
  }
  const next = event.currentTarget.querySelector('[data-adjust="' + key + '"]');
  if (next) next.focus();
}

els.statsDialogBody.addEventListener('input', handleAdjustInput);

els.leagueFilter.addEventListener('change', event => {
  state.league = event.target.value;
  renderMatches();
  renderPicks();
});

function selectMarketTab(tab) {
  state.market = tab.dataset.market;
  document.querySelectorAll('.tab').forEach(item => {
    const active = item === tab;
    item.classList.toggle('active', active);
    item.setAttribute('aria-selected', String(active));
  });
  renderMatches();
  renderPicks();
}

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => selectMarketTab(tab));
});

function wireTabList(container, tabs, onSelect) {
  if (!container) return;
  container.addEventListener('keydown', event => {
    const index = tabs.indexOf(document.activeElement);
    if (index < 0) return;
    let next = -1;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    tabs[next].focus();
    onSelect(tabs[next]);
  });
}

wireTabList(document.querySelector('.insight-tabs'), Array.from(document.querySelectorAll('[data-insight-tab]')), tab => setInsightTab(tab.dataset.insightTab));
wireTabList(document.querySelector('.tabs'), Array.from(document.querySelectorAll('.tab')), selectMarketTab);

document.querySelectorAll('[data-phase]').forEach(button => {
  button.addEventListener('click', () => {
    state.phase = button.dataset.phase;
    document.querySelectorAll('[data-phase]').forEach(b => b.classList.toggle('active', b === button));
    renderAll();
    closeDrawers();
  });
});

document.querySelectorAll('[data-sport]').forEach(button => {
  button.addEventListener('click', () => {
    state.sport = button.dataset.sport;
    document.querySelectorAll('[data-sport]').forEach(b => b.classList.toggle('active', b === button));
    state.league = 'all';
    els.leagueFilter.value = 'all';
    renderAll();
    closeDrawers();
  });
});

document.getElementById('moreSports').addEventListener('click', () => {
  const extra = document.getElementById('extraSports');
  extra.hidden = !extra.hidden;
});

els.matches.addEventListener('click', event => {
  const price = event.target.closest('[data-odds]');
  if (price) {
    const match = MATCHES.find(m => m.id === Number(price.dataset.id));
    addBet(price.dataset, match);
    return;
  }
  const row = event.target.closest('.match-row');
  if (row) selectMatch(Number(row.dataset.id));
});

els.picks.addEventListener('click', event => {
  const statsButton = event.target.closest('[data-stats-id]');
  if (statsButton) {
    event.stopPropagation();
    openStatsDialog(Number(statsButton.dataset.statsId));
    return;
  }
  const toggleButton = event.target.closest('[data-pick-toggle]');
  if (toggleButton) {
    event.stopPropagation();
    const item = highProbabilityMatches().slice(0, foldLimit())[Number(toggleButton.dataset.pickToggle)];
    if (item) addBet(item.line, item.match);
    return;
  }
  const pick = event.target.closest('.pick');
  if (pick) selectMatch(Number(pick.dataset.id));
});

els.picks.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const pick = event.target.closest('.pick');
  if (!pick || event.target !== pick) return;
  event.preventDefault();
  selectMatch(Number(pick.dataset.id));
});

els.parlays.addEventListener('click', event => {
  const button = event.target.closest('[data-parlay-index]');
  if (!button) return;
  const option = parlayOptions().slice(0, PARLAY_RESULT_LIMIT)[Number(button.dataset.parlayIndex)];
  if (!option) return;
  loadMultiple(option.legs);
  if (window.innerWidth <= 1000 && !els.betslip.classList.contains('open')) toggleDrawer(els.betslip);
});

els.splits.addEventListener('click', event => {
  const button = event.target.closest('[data-split-index]');
  if (!button) return;
  const option = splitOptions()[Number(button.dataset.splitIndex)];
  if (!option) return;
  loadSplit(option);
  if (window.innerWidth <= 1000 && !els.betslip.classList.contains('open')) toggleDrawer(els.betslip);
});

els.statsDialogClose.addEventListener('click', closeStatsDialog);
els.statsDialog.addEventListener('click', event => {
  if (event.target === els.statsDialog && !statsDialogGuard) closeStatsDialog();
});

els.betList.addEventListener('click', event => {
  const remove = event.target.closest('[data-remove]');
  if (!remove) return;
  state.bets.splice(Number(remove.dataset.remove), 1);
  renderBets();
  renderPicks();
});

els.betList.addEventListener('input', event => {
  const input = event.target.closest('[data-bet-stake]');
  if (!input) return;
  state.bets[Number(input.dataset.betStake)].stake = Number(input.value) || 0;
  renderBets();
  const next = els.betList.querySelector('[data-bet-stake="' + input.dataset.betStake + '"]');
  if (next) next.focus();
});

document.querySelectorAll('[data-mode]').forEach(button => {
  button.addEventListener('click', () => {
    state.betMode = button.dataset.mode;
    document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('active', b === button));
    renderBets();
  });
});

els.clearBets.addEventListener('click', () => {
  state.bets = [];
  renderBets();
  renderPicks();
});

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {}
  const active = document.activeElement;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '0';
  textarea.style.width = '1px';
  textarea.style.height = '1px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch (error) {}
  textarea.remove();
  if (active && typeof active.focus === 'function') active.focus();
  return copied;
}

els.copyBetsJson.addEventListener('click', async () => {
  if (!state.bets.length) return;
  const copied = await copyText(JSON.stringify(betslipJson(), null, 2));
  clearTimeout(copyFeedbackTimer);
  els.copyBetsJson.textContent = copied ? 'Copied!' : 'Copy failed';
  els.copyBetsJson.classList.toggle('copied', copied);
  copyFeedbackTimer = setTimeout(() => {
    els.copyBetsJson.textContent = 'Copy betslip data';
    els.copyBetsJson.classList.remove('copied');
  }, 1400);
});

els.stake.addEventListener('input', () => {
  renderBets();
  renderParlays();
});

function loadMultiple(items) {
  if (!items.length) return;
  const seen = new Set();
  state.bets = items.filter(item => {
    const key = betKey(item.match, item.line.market, item.line.selection);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(item => ({
    match: item.match,
    market: item.line.market,
    selection: item.line.selection,
    odds: item.line.odds,
    prob: item.line.prob,
    modelP: Number(item.modelP ?? modelProb(item.match, modelFor(item.match), item.line)),
    stake: Number(els.stake.value) || 1000
  }));
  state.betMode = 'multiple';
  document.querySelectorAll('[data-mode]').forEach(button => button.classList.toggle('active', button.dataset.mode === 'multiple'));
  renderBets();
  renderPicks();
}

function loadSplit(option) {
  if (!option || !option.legs.length) return;
  const stake = Number(els.stake.value) || 1000;
  state.bets = option.legs.map(item => ({
    match: item.match,
    market: item.line.market,
    selection: item.line.selection,
    odds: item.line.odds,
    prob: item.line.prob,
    modelP: Number(item.modelP ?? modelProb(item.match, modelFor(item.match), item.line)),
    stake
  }));
  state.betMode = 'multiple';
  document.querySelectorAll('[data-mode]').forEach(button => button.classList.toggle('active', button.dataset.mode === 'multiple'));
  renderBets();
  renderPicks();
}

els.addFolds.addEventListener('click', () => {
  loadMultiple(highProbabilityMatches().slice(0, foldLimit()));
  if (window.innerWidth <= 1000 && !els.betslip.classList.contains('open')) toggleDrawer(els.betslip);
});

els.menuToggle.addEventListener('click', () => toggleDrawer(els.sidebar));
els.betslipToggle.addEventListener('click', () => toggleDrawer(els.betslip));
els.betslipFab.addEventListener('click', () => toggleDrawer(els.betslip));
document.getElementById('betslipClose').addEventListener('click', closeDrawers);
els.overlay.addEventListener('click', closeDrawers);

[els.statsDialog, els.donateDialog, els.advisorDialog].forEach(dialog => {
  dialog.addEventListener('close', () => restoreDialogFocus(dialog));
});

document.addEventListener('keydown', event => {
  const openDrawer = els.sidebar.classList.contains('open') ? els.sidebar : els.betslip.classList.contains('open') ? els.betslip : null;
  if (event.key === 'Escape') {
    if (openDrawer) {
      event.preventDefault();
      closeDrawers();
    } else if (els.statsDialog.open) {
      event.preventDefault();
      closeStatsDialog();
    } else if (els.donateDialog.open) {
      event.preventDefault();
      closeDonateDialog();
    } else if (els.advisorDialog.open && advisorWideQuery.matches) {
      event.preventDefault();
      closeAdvisorDialog(true);
    }
    return;
  }
  if (event.key === 'Tab' && openDrawer) trapFocus(event, openDrawer);
});
