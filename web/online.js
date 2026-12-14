const online = (id) => document.getElementById(id);
let room;
let roomToken;
let busy = false;
let generation = 0;
let pollPending = false;
const message = (value) => { online('room-status').textContent = localizedResult(value); };

async function requestRoom(path, method = 'GET') {
  const headers = {};
  if (roomToken) headers.Authorization = 'Bearer ' + roomToken;
  if (room) headers['X-Bowl-Revision'] = room.revision;
  const response = await fetch('./api/room' + path, {method, headers, cache: 'no-store'});
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function drawRoom() {
  const {code, seat, count, players, player, frame, standing, result} = room;
  online('room-entry').hidden = true;
  online('room-play').hidden = false;
  const url = new URL(location.href);
  url.searchParams.set('room', code);
  // Invitees should keep their own language preference.
  url.searchParams.delete('lang');
  online('invite').value = url.href;
  online('start-room').hidden = players.length > 0 || seat !== 0;
  online('start-room').disabled = busy || count < 2;
  online('room-roll').hidden = !players.length || frame === 10;
  online('room-roll').disabled = busy || player !== seat;
  let description = code + t(' · You are P') + (seat + 1) + ' · ' + count + t('/4 players');
  if (players.length && frame < 10) description += ' · ' + t('Frame') + ' ' + (frame + 1) + ' · ' +
    (player === seat ? t('Your turn') : 'P' + (player + 1) + t(' to roll'));
  if (frame === 10) {
    const totals = players.map((frames) => cumulativeScores(frames)[9]);
    const leaders = totals.flatMap((score, i) => score === Math.max(...totals) ? ['P' + (i + 1)] : []);
    description += ' · ' + leaders.join(' & ') + (leaders.length > 1 ? t(' tie') : t(' wins'));
  }
  online('room-info').textContent = description;
  const pins = standing.map((pin) => pin ? '+' : '0');
  online('room-pins').textContent = [pins.slice(0,4), pins.slice(4,7), pins.slice(7,9), pins.slice(9)]
    .map((row, i) => ' '.repeat(i) + row.join(' ')).join('\n');
  online('room-scores').innerHTML = players.length ? '<table><caption>' + t('Scorecard') + '</caption><thead><tr><th>' + t('Player') + '</th>' +
    players[0].map((_, i) => '<th>' + (i + 1) + '</th>').join('') + '</tr></thead><tbody>' +
    players.map((frames, i) => {
      const scores = cumulativeScores(frames);
      return '<tr><th>P' + (i + 1) + '</th>' + frames.map((balls, j) =>
        '<td>' + (balls.join(' · ') || '—') + '<small>' + scores[j] + '</small></td>').join('') + '</tr>';
    }).join('') + '</tbody></table>' : '';
  message(result || (players.length ? '' : 'Waiting for players.'));
}

async function changeRoom(path) {
  if (busy) return;
  busy = true;
  const view = generation;
  if (room) drawRoom();
  try {
    const next = await requestRoom(path, 'POST');
    if (view !== generation) return;
    if (next.token) {
      roomToken = next.token;
      try { localStorage.setItem('bowl-room-' + next.code, roomToken); } catch {}
    }
    room = next;
    busy = false;
    drawRoom();
  } catch (error) {
    if (view !== generation) return;
    busy = false;
    if (room) drawRoom();
    message(Object.hasOwn(greek,error.message) ? error.message : 'Online service unavailable.');
  }
}

function openOnline() {
  // GitHub Pages hosts static files. Open rooms on the same Worker as the invite links.
  if (location.hostname === 'ckmyapps.github.io') {
    const target = new URL('https://bowl-arcade-web.chriskazan171717.chatgpt.site/');
    target.searchParams.set('online','1');
    target.searchParams.set('lang',languagePicker.value);
    if (invitedRoom) target.searchParams.set('room',invitedRoom);
    location.assign(target);
    return;
  }
  online('local').hidden = true;
  online('online').hidden = false;
}
online('online-menu').addEventListener('click', openOnline);
online('online-back').addEventListener('click', () => {
  generation++;
  busy = false;
  room = undefined;
  roomToken = undefined;
  online('room-play').hidden = true;
  online('room-entry').hidden = false;
  online('local').hidden = false;
  online('online').hidden = true;
  const url = new URL(location.href);
  url.searchParams.delete('room');
  history.replaceState(null, '', url);
  message('');
});
online('create-room').addEventListener('click', () => changeRoom(''));
online('join-room').addEventListener('submit', (event) => {
  event.preventDefault();
  if (busy) return;
  const code = online('room-code').value.trim().toUpperCase();
  if (!/^[A-F0-9]{12}$/.test(code)) return message('Enter the 12-character room code.');
  try { roomToken = localStorage.getItem('bowl-room-' + code); } catch {}
  changeRoom('/' + code + '/join');
});
online('start-room').addEventListener('click', () => changeRoom('/' + room.code + '/start'));
online('room-roll').addEventListener('click', () => changeRoom('/' + room.code + '/roll'));
online('copy-invite').addEventListener('click', async () => {
  const invite = online('invite');
  try { await navigator.clipboard.writeText(invite.value); message('Invite link copied.'); }
  catch { invite.select(); message('Select and copy the invite link.'); }
});
setInterval(async () => {
  if (!room || busy || pollPending || document.hidden || room.frame === 10) return;
  const view = generation;
  pollPending = true;
  try {
    const next = await requestRoom('/' + room.code);
    if (view === generation && !busy && next.revision > room.revision) {
      room = next;
      drawRoom();
    }
  } catch (error) {
    if (view === generation) message(Object.hasOwn(greek,error.message) ? error.message : 'Online service unavailable.');
  } finally { pollPending = false; }
}, 1500);

const invitedRoom = new URL(location.href).searchParams.get('room');
if (invitedRoom || new URL(location.href).searchParams.get('online') === '1') {
  const initial = new URL(location.href);
  // language.js has already applied and persisted any valid language handoff.
  // Do not remove lang here: it may be needed when localStorage is unavailable.
  initial.searchParams.delete('online');
  history.replaceState(history.state, '', initial);
  openOnline();
  online('room-code').value = invitedRoom || '';
}
