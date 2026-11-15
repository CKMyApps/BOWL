import base64
import json
from pathlib import Path

assets = {}
types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
         '.png': 'image/png', '.webmanifest': 'application/manifest+json'}
for path in Path('web').rglob('*'):
    if path.is_file():
        assets['/' + path.relative_to('web').as_posix()] = [
            types[path.suffix], base64.b64encode(path.read_bytes()).decode()]
out = Path('dist/server/index.js')
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text('const assets = ' + json.dumps(assets) + ';\n' +
               Path('web/rules.js').read_text() + Path('worker/room.js').read_text() + '''
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try { return await rooms(request, env, url); }
      catch (error) { console.error(error); return fail('Online service unavailable.', 503); }
    }
    const asset = assets[url.pathname === '/' ? '/index.html' : url.pathname];
    if (!asset) return new Response('Not found', {status: 404});
    return new Response(Uint8Array.from(atob(asset[1]), (byte) => byte.charCodeAt(0)),
      {headers: {'Content-Type': asset[0], 'Cache-Control': 'no-cache'}});
  }
};
''')
