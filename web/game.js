const byId = (id) => document.getElementById(id);
const rollButton = byId('roll');
const startButton = byId('start');
let players = [];
let player = 0;
let versusCPU = false;
let cpuTimer;
let currentScreen = 'menu';

function playerName(index) {
  return versusCPU && index === 1 ? 'CPU' : 'P' + (index + 1);
}

function scheduleTurn() {
  clearTimeout(cpuTimer);
  const cpuTurn = versusCPU && player === 1;
  rollButton.disabled = currentScreen !== 'play' || frame >= 10 || cpuTurn;
  if (cpuTurn && currentScreen === 'play' && frame < 10) {
    cpuTimer = setTimeout(playRoll, 750);
  }
}
let frame = 0;
let standing = Array(10).fill(true);

function drawPins() {
  const symbols = standing.map((pin) => pin ? '+' : '0');
  const rows = [symbols.slice(0, 4), symbols.slice(4, 7), symbols.slice(7, 9), symbols.slice(9)];
  byId('pins').textContent = rows.map((row, index) => ' '.repeat(index) + row.join(' ')).join('\n');
  byId('pins').setAttribute('aria-label', languagePicker.value === 'el' ? 'Όρθιες κορίνες ' + standing.filter(Boolean).length : standing.filter(Boolean).length + ' pins standing');
}

function drawScores() {
  const headings = Array.from({length: 10}, (_, index) => '<th scope="col">' + (index + 1) + '</th>');
  const rows = players.map((frames, index) => {
    const scores = cumulativeScores(frames);
    const cells = frames.map((balls, frameIndex) => {
      const marks = balls.map((pins, i) => {
        if (pins === 10 && (i === 0 || balls[i - 1] === 10)) return 'X';
        if (i > 0 && balls[i - 1] < 10 && balls[i - 1] + pins === 10 &&
            (i === 1 || balls[0] === 10)) return '/';
        if (pins === 10) return 'X';
        return pins || '–';
      });
      return '<td>' + (marks.join(' ') || '·') + '<small>' + scores[frameIndex] + '</small></td>';
    });
    return '<tr' + (index === player && frame < 10 ? ' class="current"' : '') + '><th scope="row">' +
      playerName(index) + '</th>' + cells.join('') + '</tr>';
  });
  byId('score').innerHTML = '<table><caption>' + t('Scorecard') + '</caption><thead><tr><th scope="col">' + t('Player') + '</th>' +
    headings.join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table>';
}

function drawTurn() {
  const balls = players[player][frame];
  byId('turn').textContent = (versusCPU && player === 1 ? 'CPU' : t('Player') + ' ' + (player + 1)) + ' · ' + t('Frame') + ' ' + (frame + 1) + ' · ' + t('Ball') + ' ' + (balls.length + 1);
}

byId('setup').addEventListener('submit', (event) => {
  event.preventDefault();
  if (players.length && frame < 10 && !confirm(t('Start a new game and clear the current scorecard?'))) return;
  const selection = byId('count').value;
  versusCPU = selection === 'cpu';
  players = Array.from({length: versusCPU ? 2 : Number(selection)}, () => Array.from({length: 10}, () => []));
  player = 0;
  frame = 0;
  standing.fill(true);
  startButton.textContent = t('New game');
  byId("setup").hidden = true;
  byId("menu-status").textContent = "";
  showScreen("play");
  saveGame();
  drawTurn();
  drawPins();
  drawScores();
  setStatus('Press ROLL to bowl.');
  rollButton.focus();
});

rollButton.addEventListener('click', () => {
  if (!rollButton.disabled) playRoll();
});

let lastStatus = '';
function setStatus(value) {
  lastStatus = value;
  renderStatus();
}
function renderStatus() {
  byId('status').textContent = localizedResult(lastStatus);
  if (frame < 10) return;
  const totals = players.map((frames) => cumulativeScores(frames)[9]);
  const best = Math.max(...totals);

  const winners = totals.flatMap((total, index) => total === best ? [playerName(index)] : []);
  byId('turn').textContent = t('Game over');
  byId('status').textContent += ' ' + (players.length === 1 ? t('Final score') :
    winners.length === 1 ? winners[0] + t(' wins') : t('Tie · ') + winners.join(' & ')) + ' · ' + best;
}

function playRoll() {
  const bowler = playerName(player);
  const game = {players, player, frame, standing};
  bowl(game);
  ({player, frame, standing} = game);
  setStatus(game.result.replace(/^P\d+/, bowler));
  drawPins();
  saveGame();
  drawScores();
  scheduleTurn();
  if (frame < 10) {
    drawTurn();
    return;
  }
  recordStatistics(Math.max(...players.map(frames => cumulativeScores(frames)[9])));
  renderStatus();
  rollButton.disabled = true;
  byId('back').focus();
}

drawPins();
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(console.warn));
}

const saveKey = 'bowl-game-v2';
function saveGame() {
  try {
    if (frame < 10) localStorage.setItem(saveKey, JSON.stringify({players, player, frame, standing, versusCPU}));
    else localStorage.removeItem(saveKey);
  } catch {
    byId('menu-status').textContent = t('Browser storage is unavailable.');
  }
}

function showScreen(screen) {
  currentScreen = screen;
  scheduleTurn();
  byId('main-menu').hidden = screen !== 'menu';
  byId('back').hidden = screen === 'menu';
  byId('back').textContent = ['setup', 'settings', 'instructions', 'statistics'].includes(screen) && players.length
    ? t('Back to Game') : t('Back to Menu');
  for (const id of ['setup', 'instructions', 'settings', 'statistics']) byId(id).hidden = screen !== id;
  document.querySelector('.lane').hidden = screen !== 'play';
  byId('score').hidden = screen !== 'play';
  byId('menu-status').textContent = '';
}
byId('back').addEventListener('click', () => {
  showScreen(currentScreen !== 'play' && players.length ? 'play' : 'menu');
});
document.querySelectorAll('[data-panel]').forEach((button) => {
  button.addEventListener('click', () => {
    showScreen(button.dataset.panel);
    if (button.dataset.panel === 'statistics') drawStatistics();
  });
});

byId('load').addEventListener('click', () => {
  try {
    const save = JSON.parse(localStorage.getItem(saveKey));
    if (!save) {
      byId('menu-status').textContent = t('No game saved yet.');
      return;
    }
    ({players, player, frame, standing} = save);
    versusCPU = save.versusCPU === true;
    byId('count').value = versusCPU ? 'cpu' : players.length;
    showScreen('play');
    drawPins();
    drawScores();
    drawTurn();
    setStatus('Game resumed.');
    byId('menu-status').textContent = '';
    rollButton.focus();
  } catch {
    byId('menu-status').textContent = t('Could not load the saved game.');
  }
});

const statisticsKey = 'bowl-statistics-v1';

function readStatistics() {
  try {
    return JSON.parse(localStorage.getItem(statisticsKey)) ??
      {games: 0, best: null, strikes: 0, spares: 0};
  } catch {
    return {games: 0, best: null, strikes: 0, spares: 0};
  }
}

function recordStatistics(best) {
  const stats = readStatistics();
  stats.games++;
  stats.best = Math.max(stats.best ?? 0, best);
  for (const frames of players) {
    for (const balls of frames) {
      if (balls[0] === 10) stats.strikes++;
      else if (balls[0] + balls[1] === 10) stats.spares++;
    }
  }
  try {
    localStorage.setItem(statisticsKey, JSON.stringify(stats));
  } catch {
    byId('menu-status').textContent = t('Browser storage is unavailable.');
  }
}

function drawStatistics() {
  const stats = readStatistics();
  byId('games-played').textContent = stats.games;
  byId('best-score').textContent = stats.best ?? '—';
  byId('strike-count').textContent = stats.strikes;
  byId('spare-count').textContent = stats.spares;
}
