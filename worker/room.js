const lifetime = 24 * 60 * 60 * 1000;
const secret = () => crypto.randomUUID().replaceAll('-', '');
const reply = (value, status = 200) =>
  Response.json(value, {status, headers: {'Cache-Control': 'no-store'}});
const fail = (error, status) => reply({error}, status);

function publicRoom(code, state, token, revision) {
  const {members, ...game} = state;
  return {code, ...game, revision, count: members.length, seat: members.indexOf(token)};
}

async function rooms(request, env, url) {
  if (request.method === 'POST' && request.headers.get('Origin') !== url.origin) {
    return fail('Open BOWL directly to play online.', 403);
  }
  if (request.method === 'POST' && url.pathname === '/api/room') {
    const code = secret().slice(0, 12).toUpperCase();
    const token = secret();
    const state = {members: [token], players: [], player: 0, frame: 0, standing: Array(10).fill(true)};
    await env.DB.batch([
      env.DB.prepare('DELETE FROM rooms WHERE expires < ?').bind(Date.now()),
      env.DB.prepare('INSERT INTO rooms VALUES (?, 0, ?, ?)').bind(code, Date.now() + lifetime, JSON.stringify(state))
    ]);
    return reply({...publicRoom(code, state, token, 0), token}, 201);
  }
  const match = /^\/api\/room\/([A-F0-9]{12})(?:\/(join|start|roll))?$/.exec(url.pathname);
  if (!match) return fail('Room not found.', 404);
  const [, code, action] = match;
  const row = await env.DB.prepare('SELECT revision, state FROM rooms WHERE id = ? AND expires > ?')
    .bind(code, Date.now()).first();
  if (!row) return fail('Room not found or expired.', 404);
  const state = JSON.parse(row.state);
  let token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
  let seat = state.members.indexOf(token);
  if (!action && request.method === 'GET') {
    if (seat < 0) return fail('Join this room first.', 403);
    return reply(publicRoom(code, state, token, row.revision));
  }
  if (request.method !== 'POST' || !action) return fail('Unsupported request.', 405);
  if (action === 'join') {
    if (seat >= 0) return reply({...publicRoom(code, state, token, row.revision), token});
    if (state.players.length || state.members.length >= 4) return fail('This room is full or already playing.', 409);
    token = secret();
    state.members.push(token);
  } else if (action === 'start') {
    if (seat !== 0 || state.members.length < 2 || state.players.length) return fail('Only the host can start with 2–4 players.', 409);
    state.players = state.members.map(() => Array.from({length: 10}, () => []));
  } else {
    if (seat !== state.player || !state.players.length || state.frame >= 10 ||
        request.headers.get('X-Bowl-Revision') !== String(row.revision)) {
      return fail('Wait for your turn or try again.', 409);
    }
    bowl(state);
  }
  const updated = await env.DB.prepare('UPDATE rooms SET state = ?, revision = revision + 1, expires = ? WHERE id = ? AND revision = ?')
    .bind(JSON.stringify(state), Date.now() + lifetime, code, row.revision).run();
  if (!updated.meta.changes) return fail('Room changed. Try again.', 409);
  const view = publicRoom(code, state, token, row.revision + 1);
  return reply(action === 'join' ? {...view, token} : view);
}
