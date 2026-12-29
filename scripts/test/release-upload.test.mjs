import {test} from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

test('direct release upload preserves authored drafts, generates a fallback only when needed, and refuses unsafe targets', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'life-guide-upload-'));
  try {
    for (const file of ['release-draft.mjs', 'release-notes.mjs', 'release-notices.mjs']) {
      fs.copyFileSync(new URL('../' + file, import.meta.url), path.join(root, file));
    }
    fs.mkdirSync(path.join(root, 'dist'));
    fs.writeFileSync(path.join(root, 'dist/payload.zip'), 'fixture');
    const probe = `
      const calls = [];
      const mode = process.env.MODE;
      const release = {
        id: 41, tag_name: mode === 'wrong-tag' ? 'v0.0.1' : 'v9.9.9',
        draft: !['already-published', 'public-retry'].includes(mode),
        prerelease: mode === 'prerelease',
        body: mode === 'blank-body' ? '   ' : mode === 'template-body' ? '<!-- 待写 -->' : 'Preserve this authored body exactly.',
        assets: []
      };
      globalThis.fetch = async (url, options = {}) => {
        const method = options.method || 'GET';
        const body = options.headers?.['Content-Type'] === 'application/json' ? JSON.parse(options.body || 'null') : null;
        calls.push({url, method, body});
        if (mode === 'api-error') return new Response('unavailable', {status: 503});
        if (url.endsWith('/releases?per_page=100&page=1')) return Response.json(['already-published', 'custom-draft', 'blank-body', 'template-body', 'prerelease'].includes(mode) ? [release] : []);
        if (url.endsWith('/releases/generate-notes')) {
          if (mode === 'generate-error') return new Response('unavailable', {status: 503});
          return Response.json({body: mode === 'invalid-notes' ? 123 : 'Fixture automatically generated notes'});
        }
        if (url.endsWith('/releases') && method === 'POST') return Response.json({...release, ...body});
        if (url.endsWith('/releases/41') && method === 'PATCH') return Response.json({...release, ...body});
        return Response.json(release);
      };
      process.argv[2] = 'dist';
      try { await import('./release-draft.mjs'); }
      catch(e) { console.error(e.message); process.exitCode = 1; }
      console.log(JSON.stringify(calls));
    `;
    const modes = ['create', 'custom-draft', 'blank-body', 'template-body', 'retry', 'wrong-tag', 'already-published', 'public-retry', 'prerelease', 'api-error', 'generate-error', 'invalid-notes'];
    for (const mode of modes) {
      const result = spawnSync(process.execPath, ['--input-type=module', '-e', probe], {
        cwd: root, encoding: 'utf8', env: {...process.env, MODE: mode, REPO: 'fixture/app', TAG: 'v9.9.9', GH_TOKEN: 'fixture',
          GITHUB_OUTPUT: '', RELEASE_ID: ['retry', 'wrong-tag', 'public-retry'].includes(mode) ? '41' : ''},
      });
      const success = ['create', 'custom-draft', 'blank-body', 'template-body', 'retry'].includes(mode);
      assert.equal(result.status === 0, success, mode + result.stdout + result.stderr);
      const calls = JSON.parse(result.stdout.trim().split('\n').at(-1));
      const create = calls.find(call => call.method === 'POST' && call.url.endsWith('/releases'));
      const patch = calls.find(call => call.method === 'PATCH');
      const generate = calls.find(call => call.url.endsWith('/releases/generate-notes'));
      const upload = calls.find(call => call.url.startsWith('https://uploads.github.com/repos/fixture/app/releases/41/assets?'));
      assert.equal(Boolean(upload), success, mode);
      if (['custom-draft', 'retry'].includes(mode)) {
        assert.equal(create, undefined); assert.equal(patch, undefined); assert.equal(generate, undefined);
      } else if (success) {
        assert.equal(generate.method, 'POST'); assert.equal(generate.body.tag_name, 'v9.9.9');
        const fallback = mode === 'create' ? create.body.body : patch.body.body;
        assert.match(fallback, /Fixture automatically generated notes/);
        assert.match(fallback, /SmartScreen/); assert.match(fallback, /SHA256SUMS/); assert.match(fallback, /Android/);
        if (mode === 'create') { assert.equal(create.body.draft, true); assert.equal(create.body.prerelease, false); }
        else { assert.deepEqual(Object.keys(patch.body), ['body']); assert.equal(create, undefined); }
      } else {
        assert.equal(create, undefined); assert.equal(patch, undefined);
      }
    }
  } finally { fs.rmSync(root, {recursive: true, force: true}); }
});
