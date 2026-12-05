import cp from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { expectedFiles, expectedCarriers } from '../scripts/release-assets.mjs?fixture';

const { VERSION, TAG, GITHUB_REPOSITORY, SOURCE_COMMIT, RELEASE_ID, TEST_CASE, VERIFIED_SHA256, PATCH_ATTEMPT } = process.env;
const hash = value => 'sha256:' + createHash('sha256').update(value).digest('hex');
const makeAsset = (name, body, id) => ({ name, state: 'uploaded', digest: hash(body), id });
const assets = expectedFiles(VERSION).map((name, i) => makeAsset(name, 'fixture:' + name, i + 1));
const feeds = new Map();
for (const [name, carriers] of Object.entries(expectedCarriers(VERSION))) {
  const content = [`version: ${VERSION}`, ...carriers.map(carrier => `- url: ${carrier}`)].join('\n') + '\n';
  const id = assets.length + 1;
  assets.push(makeAsset(name, content, id));
  feeds.set(id, content);
}

cp.execFileSync = (command, args) => {
  const ref = 'refs/tags/' + TAG;
  if (command !== 'git' || args.join(' ') !== ['ls-remote', '--exit-code', 'origin', ref, ref + '^{}'].join(' ')) {
    throw new Error('Unexpected subprocess in the verification fixture');
  }
  return SOURCE_COMMIT + '\t' + ref + '\n';
};
syncBuiltinESMExports();

globalThis.fetch = async (input, options = {}) => {
  const url = new URL(input);
  const endpoint = `/repos/${GITHUB_REPOSITORY}/releases`;
  if (!['fixture.invalid', 'api.github.com'].includes(url.hostname) || !url.pathname.startsWith(endpoint + '/')) {
    throw new Error('Unexpected API route in the verification fixture');
  }
  const route = url.pathname.slice(endpoint.length);
  if (options.method === 'PATCH') {
    if (url.hostname !== 'fixture.invalid' || route !== '/' + RELEASE_ID) throw new Error('Unexpected mutation route');
    const request = JSON.parse(options.body);
    if (request.draft !== false || request.make_latest !== 'true') throw new Error('Unexpected simulated publication request');
    fs.writeFileSync(PATCH_ATTEMPT, options.body, { flag: 'wx' });
    throw new Error('CHECKS_OK: fixture blocked the publication request');
  }
  if (options.method && options.method !== 'GET') throw new Error('Unexpected HTTP method');
  if (url.hostname === 'api.github.com') {
    if (route === '/' + RELEASE_ID + '/assets') return Response.json(assets);
    const match = /^\/assets\/(\d+)$/.exec(route);
    if (match && options.headers?.Accept === 'application/octet-stream' && feeds.has(Number(match[1]))) {
      return new Response(feeds.get(Number(match[1])));
    }
    throw new Error('Unexpected draft validation request');
  }
  if (route === '/latest') return new Response(null, { status: 404 });
  if (route !== '/' + RELEASE_ID) throw new Error('Unexpected release gate request');
  const draftAssets = [...assets, { name: 'SHA256SUMS', state: 'uploaded', digest: 'sha256:' + VERIFIED_SHA256 }];
  switch (TEST_CASE) {
    case 'match': break;
    case 'missing-asset': draftAssets.shift(); break;
    case 'extra-asset': draftAssets.push(makeAsset('extra.zip', 'unexpected', 100)); break;
    case 'changed-asset-digest': draftAssets[0].digest = hash('changed binary'); break;
    case 'changed-manifest-digest': draftAssets.at(-1).digest = hash('changed checksum manifest'); break;
    default: throw new Error('Unknown verification case');
  }
  return Response.json({ id: Number(RELEASE_ID), tag_name: TAG, draft: true, prerelease: false, assets: draftAssets });
};
