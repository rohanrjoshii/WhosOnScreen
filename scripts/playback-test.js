// Run the bundled content script in an isolated headless Chrome on CI.
// The player, extension messages and inference response are deterministic fixtures.
const assert = require('node:assert');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const esbuild = require('esbuild');

async function fixture() {
  const video = document.querySelector('video');
  for (const [key, value] of Object.entries({
    currentTime: 12, duration: 5400, paused: false, readyState: 4, videoWidth: 640, videoHeight: 360,
  })) Object.defineProperty(video, key, { value });
  const original = Element.prototype.attachShadow;
  let shadow;
  Element.prototype.attachShadow = function (config) {
    const root = original.call(this, config);
    if (this.localName === 'wos-overlay') shadow = root;
    return root;
  };
  CanvasRenderingContext2D.prototype.drawImage = function () {
    this.fillStyle = '#888';
    this.fillRect(0, 0, this.canvas.width, this.canvas.height);
  };
  const list = ['Robert Downey Jr.', 'Chris Evans', 'Mark Ruffalo'].map((name, id) => ({ name, id: id + 1 }));
  const key = 'the-avengers-movie-24428';
  let listener;
  let lookups = 0;
  let scans = 0;
  const event = { addListener() {}, removeListener() {} };
  const runtime = {
    onMessage: { addListener(fn) { listener = fn; }, removeListener() {} },
    async sendMessage(message) {
      if (message.type === 'wos:request-identify') {
        lookups++;
        const info = message.titleInfo;
        if (info.title !== 'The Avengers' || info.year !== 2012) throw Error('Wrong title ' + info.title);
        listener({ type: 'wos:update-results', generation: info.generation, playbackKey: info.playbackKey,
          title: info.title, titleKey: key, fullCast: list, onnxReady: false }, {}, () => {});
        listener({ type: 'wos:cast-indexed', titleKey: key, indexed: 3 }, {}, () => {});
      }
      if (message.type === 'wos:recognize-faces') {
        scans++;
        if (message.titleKey !== key) throw Error('Gallery key mismatch');
        return { ok: true, matches: [{ actorId: 2, confidence: 'high', similarity: 0.65 }] };
      }
      return { ok: true };
    },
  };
  window.chrome = window.chrome || {};
  Object.assign(window.chrome, { runtime, storage: { onChanged: event, local: { get: async () => ({}) } } });
  const script = document.createElement('script');
  script.src = '/content.js';
  await new Promise(resolve => { script.onload = resolve; document.head.append(script); });
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  await delay(500);
  if (lookups) throw Error('Looked up placeholder');
  document.querySelector('h1').textContent = 'Marvel’s The Avengers';
  video.dispatchEvent(new Event('playing'));
  await delay(850);
  const find = sel => shadow.querySelector(sel);
  if (lookups !== 1 || !scans || !find('.wos-panel.wos-visible') || !find('.wos-panel').offsetWidth ||
      find('.wos-actor-name')?.textContent !== 'Chris Evans') throw Error('Automatic scene failed ' + lookups + '/' + scans);
  if (document.activeElement === document.querySelector('wos-overlay')) throw Error('Stole keyboard focus');
  find('[data-view=fullcast]').click();
  if (shadow.querySelectorAll('.wos-card').length !== 3) throw Error('Cast missing');
  find('.wos-minimize').click();
  if (!find('.wos-expand').offsetWidth) throw Error('Could not minimize');
  find('.wos-expand').click();
  find('.wos-close-btn').click();
  video.dispatchEvent(new Event('playing'));
  await delay(650);
  if (lookups !== 1 || find('.wos-panel.wos-visible')) throw Error('Dismissal ignored');
  window.__wosCleanup();
  document.body.dataset.test = 'passed';
}

module.exports = async function testPlayback() {
  const bundle = await esbuild.build({ entryPoints: ['src/content/index.js'], bundle: true, minify: true,
    loader: { '.css': 'text' }, write: false, target: 'chrome120' });
  const html = '<!doctype html><title>Video player</title><body><h1 data-testid="player-title"></h1>' +
    '<video width="640" height="360"></video><script>(' + fixture.toString() +
    ')().catch(e=>document.body.dataset.error=e.message)</script>';
  const compiled = [bundle.outputFiles[0].text];
  if (fs.existsSync('dist/content.js')) compiled.push(fs.readFileSync('dist/content.js', 'utf8'));
  let content;
  const server = http.createServer((req, res) => {
    if (req.url === '/content.js') {
      res.setHeader('Content-Type', 'text/javascript');
      res.end(content);
    } else {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(html);
    }
  });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wos-test-'));
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    for (content of compiled) {
      const { stdout } = await promisify(execFile)(process.env.CHROME_BIN || 'google-chrome', [
        '--headless', '--disable-gpu', '--no-first-run', '--user-data-dir=' + dir,
        '--virtual-time-budget=5000', '--dump-dom', 'http://127.0.0.1:' + server.address().port + '/watch/123',
      ], { timeout: 25000 });
      assert(stdout.includes('data-test="passed"'), stdout.slice(0, 600));
    }
    console.log('[wos] Headless Chrome playback integration passed.');
  } finally {
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
};
