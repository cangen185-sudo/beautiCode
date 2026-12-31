import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { evaluate } from './wb-connection.mjs';

/**
 * @param {object} options
 * @param {typeof import('../packages/core/dist/index.js')} options.core
 * @param {ReturnType<typeof import('./wb-runner-log.mjs').createWorkBuddyLogger>} options.log
 * @param {(error: unknown) => string} options.safeErrorCode
 * @param {string} options.DATA_DIR
 * @param {string} options.STATE_FILE
 * @param {(file: string) => { wallpaper?: string } | null} options.readPersistState
 * @param {number} options.GALLERY_PORT_BASE
 * @param {string} options.GALLERY_TOKEN
 * @param {string} options.CENTER_URL
 * @param {{ pending: object | null }} options.diagnostics
 */
export function createWorkBuddyGallery({
  core, log, safeErrorCode, DATA_DIR, STATE_FILE, readPersistState, GALLERY_PORT_BASE, GALLERY_TOKEN, CENTER_URL, diagnostics,
}) {
let galleryConn = null;
let galleryPort = null;
let galleryServer = null;
let galleryApplyFn = null;
const skinRegistry = new Map();
const enqueueGalleryApply = core.createSerialTaskQueue();

/**
 * @param {string} skinId
 * @param {{ connection?: typeof galleryConn, applyFn?: typeof galleryApplyFn, signal?: AbortSignal }} [options]
 */
function installOnlineSkinWorkBuddy(skinId, { connection = galleryConn, applyFn = galleryApplyFn, signal } = {}) {
  const isCurrent = () => Boolean(
    connection &&
    applyFn &&
    connection === galleryConn &&
    applyFn === galleryApplyFn &&
    (!connection.ws || connection.ws.readyState === WebSocket.OPEN),
  );
  return enqueueGalleryApply(async () => {
    if (!isCurrent()) {
      return { ok: false, error: '守护未连接 WorkBuddy，请稍后重试。' };
    }
    let canConfirmFromDisk = false;
    const res = await core.installApprovedSkinToStateHost({
      versionedTarget: true,
      skinId,
      dataDir: DATA_DIR,
      hostLabel: 'WorkBuddy',
      cachedSkin: skinRegistry.get(skinId) || null,
      signal,
      stallTimeoutMs: 60_000,
      applyTimeoutMs: 30_000,
      isCurrent,
      apply: async ({ file, name, provenance, requestId, signal: applySignal }) => {
        // A pre-existing selection of this same path cannot prove a new commit.
        try {
          const previous = fs.existsSync(STATE_FILE) ? readPersistState(STATE_FILE)?.wallpaper : null;
          canConfirmFromDisk = previous == null || (typeof previous === 'string' &&
            path.resolve(previous).toLowerCase() !== path.resolve(file).toLowerCase());
        } catch {}
        await applyFn({ file, name, provenance, requestId, signal: applySignal });
      },
      verifyApplied: async ({ file, requestId }) => {
        if (isCurrent()) {
          try {
            const state = await evaluate(
              connection,
              `window.__bcCancelBackgroundApply ? window.__bcCancelBackgroundApply(${JSON.stringify(requestId)}) : null`,
              3000,
            );
            if (state?.status === 'committed') return 'committed';
            if (state?.status === 'cancelled-not-committed' || state?.status === 'failed-not-committed') {
              return 'not-committed';
            }
          } catch {}
        }
        if (!canConfirmFromDisk) return 'unknown';
        try {
          const disk = readPersistState(STATE_FILE);
          if (
            disk &&
            typeof disk.wallpaper === 'string' &&
            path.resolve(disk.wallpaper).toLowerCase() === path.resolve(file).toLowerCase()
          ) {
            return 'committed';
          }
        } catch {}
        return 'unknown';
      },
      onApplied: async ({ file, skin }) => {
        const renderer = await evaluate(connection, `(() => {
          const raw = window.__bcPersistGet && window.__bcPersistGet();
          if (!raw) return null;
          const state = JSON.parse(raw);
          return state.themes?.find(t => t.id === state.activeThemeId)?.name ?? null;
        })()`, 2500).catch(() => null);
        if (!isCurrent()) throw new Error('窗口连接已失效，请重试。');
        diagnostics.pending = { catalog: skin.name, renderer, file, at: Date.now() };
        log.info('skin-center-applied');
      },
    });
    skinRegistry.set(res.skin.id, res.skin);
    return { ok: true, message: res.message };
  });
}

function mediaIdentity(info) {
  return `${info.dev}:${info.ino}:${info.size}:${info.mtimeMs}:${info.ctimeMs}`;
}

function assertStableMedia(file, expectedIdentity) {
  const logical = path.resolve(String(file || ''));
  const logicalInfo = fs.lstatSync(logical);
  if (logicalInfo.isSymbolicLink()) throw new Error('媒体路径不能是符号链接。');
  const resolved = fs.realpathSync.native(logical);
  const info = fs.lstatSync(resolved);
  if (info.isSymbolicLink() || !info.isFile()) throw new Error('媒体路径不是普通文件。');
  if (expectedIdentity && mediaIdentity(info) !== expectedIdentity) {
    throw new Error('媒体文件在应用前发生变化。');
  }
  return { path: resolved, identity: mediaIdentity(info) };
}

async function validateLocalMedia(file) {
  const logical = path.resolve(String(file || ''));
  const ext = path.extname(logical).toLowerCase();
  const video = core.isVideoExtension(ext);
  if (!video && !core.IMAGE_EXTENSIONS.some(allowed => allowed === ext)) {
    throw new Error('不支持的媒体格式。');
  }
  const first = assertStableMedia(logical);
  const checked = video
    ? await core.validateVideoFile(first.path, { mode: 'fast' })
    : await core.validateImageFile(first.path, { mode: 'fast' });
  const stable = assertStableMedia(checked.filePath, first.identity);
  return { path: stable.path, identity: stable.identity };
}

async function buildCatalog() {
  skinRegistry.clear();
  const skins = await core.listApprovedSkins();
  for (const skin of skins) skinRegistry.set(skin.id, skin);
  return skins;
}

function galleryPage() {
  const tokenJson = JSON.stringify(GALLERY_TOKEN);
  return `<!doctype html><html lang="zh"><head><meta charset="utf-8"><title>beauticode 皮肤商城</title><style>
body{margin:0;background:#101114;color:rgba(228,228,228,.92);font:15px -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif}
header{padding:16px 22px;border-bottom:.5px solid rgba(255,255,255,.12);background:rgb(36,36,36)}
h1{margin:0;font-size:15px;font-weight:500}
header p{margin:4px 0 0;font-size:12px;color:rgba(228,228,228,.55)}
main{padding:16px 22px;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
.card{border:.5px solid rgba(255,255,255,.14);outline:.5px solid rgba(255,255,255,.07);outline-offset:-.5px;border-radius:14px;overflow:hidden;background:rgb(36,36,36);cursor:pointer;text-align:left;color:rgba(228,228,228,.92);padding:0;font:inherit}
.card:hover{background:rgba(255,255,255,.09)}
.card img,.card video{width:100%;aspect-ratio:16/10;object-fit:cover;display:block;background:rgb(24,24,24)}
.card span{display:block;padding:8px 10px;font-size:13px}
#msg{padding:10px 22px;min-height:20px;color:rgba(228,228,228,.55);font-size:12px}
</style></head><body>
<header><h1>beauticode 皮肤商城</h1><p>公用皮肤 · 点卡片直接应用到 WorkBuddy · 把文件放进皮肤目录可上架自己的皮肤</p></header>
<div id="msg">正在读取目录…</div><main id="grid"></main>
<script>
var TOKEN = ${tokenJson};
fetch('/api/catalog?t=' + encodeURIComponent(TOKEN)).then(function(r){return r.json()}).then(function(d){
  var g = document.getElementById('grid');
  document.getElementById('msg').textContent = d.skins.length ? ('共 ' + d.skins.length + ' 款') : '目录是空的';
  (d.skins || []).forEach(function(s){
    var card = document.createElement('button');
    card.className = 'card';
    card.dataset.id = s.id;
    card.dataset.name = s.name || '';
    var media = document.createElement('img');
    media.loading = 'lazy'; media.alt = '';
    media.src = '/media?id=' + encodeURIComponent(s.id) + '&t=' + encodeURIComponent(TOKEN);
    var span = document.createElement('span');
    span.textContent = s.name + (s.type === 'video' ? ' · 视频' : '');
    card.appendChild(media); card.appendChild(span); g.appendChild(card);
  });
  g.addEventListener('click', function(ev){
    var c = ev.target.closest('.card'); if (!c) return;
    document.getElementById('msg').textContent = '正在应用「' + c.dataset.name + '」…';
    fetch('/apply', { method: 'POST', headers: { 'content-type': 'application/json', 'x-beauticode-media-token': TOKEN }, body: JSON.stringify({ id: c.dataset.id }) })
      .then(function(r){return r.json()}).then(function(j){
        document.getElementById('msg').textContent = j.ok ? ('已应用到 WorkBuddy：「' + c.dataset.name + '」') : (j.error || '应用失败');
      }).catch(function(){ document.getElementById('msg').textContent = '应用失败（守护未连接？）'; });
  });
});
</script></body></html>`;
}

function isLoopbackHost(hostHeader) {
  const host = String(hostHeader || '').split(':')[0].toLowerCase();
  return host === '127.0.0.1' || host === 'localhost' || host === '::1' || host === '[::1]';
}

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (origin === 'null') return true;
  try {
    const parsed = new URL(origin);
    return parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost' || parsed.hostname === '::1';
  } catch {
    return false;
  }
}

function requestToken(req, url, body) {
  const header = req.headers['x-beauticode-media-token'];
  if (typeof header === 'string' && header) return header;
  if (url.searchParams.get('t')) return url.searchParams.get('t');
  if (body && typeof body.token === 'string') return body.token;
  return '';
}

function deny(res, status, error) {
  if (res.destroyed || res.writableEnded) return;
  if (res.headersSent) { res.destroy(); return; }
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ ok: false, error }));
}

function startGalleryServer(applyFn) {
  galleryApplyFn = applyFn;
  if (galleryServer && galleryPort) return Promise.resolve(galleryPort);

  const galleryHandler = (req, res) => {
    if (!isLoopbackHost(req.headers.host) || !isAllowedOrigin(req.headers.origin)) {
      deny(res, 403, 'forbidden origin');
      return;
    }
    const u = core.parseLocalRequestUrl(req, res);
    if (!u) return;
    const allowedOrigin = req.headers.origin && isAllowedOrigin(req.headers.origin) ? req.headers.origin : '';
    if (allowedOrigin) res.setHeader('access-control-allow-origin', allowedOrigin);
    res.setHeader('access-control-allow-headers', 'content-type, x-beauticode-media-token');
    res.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS');
    if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return; }
    res.setHeader('content-type', 'application/json; charset=utf-8');

    const tokenOk = requestToken(req, u, null) === GALLERY_TOKEN;
    res.setHeader('referrer-policy', 'no-referrer');
    res.setHeader('cache-control', 'no-store');
    if (!tokenOk) { deny(res, 403, 'bad token'); return; }

    if (u.pathname === '/beauticode/gallery' || u.pathname === '/') {
      res.setHeader('content-type', 'text/html; charset=utf-8');
      res.end(galleryPage());
      return;
    }

    if (u.pathname === '/api/catalog') {
      buildCatalog().then((skins) => res.end(JSON.stringify({ skins, url: CENTER_URL }))).catch((error) => deny(res, 502, error.message));
      return;
    }
    if (u.pathname === '/media') {
      const id = u.searchParams.get('id') || '';
      if (!core.isSafeSkinId(id)) { deny(res, 400, 'bad id'); return; }
      Promise.resolve(skinRegistry.get(id) || core.getApprovedSkin(id)).then(async (skin) => {
        skinRegistry.set(id, skin);
        const download = await core.downloadApprovedAsset(skin, 'image', { directory: path.join(DATA_DIR, 'tmp', 'gallery'), signal: core.responseAbortSignal(res) });
        res.setHeader('content-type', download.contentType || 'application/octet-stream');
        try { await core.streamLocalFile(download.filePath, res); }
        finally { fs.rmSync(download.tempDir, { recursive: true, force: true }); }
      }).catch((error) => deny(res, 502, error.message));
      return;
    }
    if (u.pathname === '/apply') {
      if (req.method !== 'POST') { deny(res, 405, 'POST required'); return; }
      const connection = galleryConn;
      const apply = galleryApplyFn;
      const current = () => connection && apply && connection === galleryConn && apply === galleryApplyFn &&
        (!connection.ws || connection.ws.readyState === WebSocket.OPEN);
      const chunks = [];
      let n = 0;
      req.on('data', (c) => {
        n += c.length;
        if (n > 4096) { req.destroy(); return; }
        chunks.push(c);
      });
      req.on('end', () => core.guardHttpHandler(async () => {
        let body = {};
        try { body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { body = {}; }
        if (requestToken(req, u, body) !== GALLERY_TOKEN) { deny(res, 403, 'bad token'); return; }
        const id = String(body.id || '');
        if (!core.isSafeSkinId(id)) { deny(res, 400, 'bad id'); return; }
        if (!current()) { deny(res, 503, '守护未连接 WorkBuddy'); return; }
        try {
          const result = await installOnlineSkinWorkBuddy(id, {
            connection, applyFn: apply, signal: core.responseAbortSignal(res),
          });
          if (!result.ok) { deny(res, 409, result.error); return; }
          res.end(JSON.stringify({ ...result, name: skinRegistry.get(id)?.name }));
        } catch (error) { deny(res, 500, core.sanitizeControlCenterError(error)); }
      })(req, res));
      return;
    }
    deny(res, 404, 'not found');
  };

  return new Promise((resolve) => {
    let p = GALLERY_PORT_BASE;
    const tryNext = () => {
      if (p >= GALLERY_PORT_BASE + 9) {
        log.warn('皮肤商城端口耗尽（9337-9345），未启动（其余功能不受影响）');
        resolve(null);
        return;
      }
      const port = p++;
      const server = createServer(core.guardHttpHandler(galleryHandler));
      server.once('error', (e) => {
        if ('code' in e && e.code === 'EADDRINUSE') { log.info(`皮肤商城端口 ${port} 被占，换下一个…`); tryNext(); }
        else { log.warn('skin-center-service-error', safeErrorCode(e)); resolve(null); }
      });
      server.listen(port, '127.0.0.1', () => {
        galleryServer = server;
        galleryPort = port;
        log.info(`皮肤商城 ✓ http://127.0.0.1:${port}/beauticode/gallery（仅本机，需令牌）`);
        resolve(port);
      });
    };
    tryNext();
  });
}

  return {
    startGalleryServer, validateLocalMedia, assertStableMedia, skinRegistry, installOnlineSkinWorkBuddy,
    get port() { return galleryPort; },
    attach(c) { galleryConn = c; },
    detach(c) { if (galleryConn === c) galleryConn = null; },
    close() { galleryServer?.close(); },
  };
}
