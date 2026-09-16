'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
assert.doesNotMatch(source, /already playing on another device/i);
assert.doesNotMatch(source, /scoreHistory|SCORE_HISTORY_FILE|resetScores/);

const game = require('./server');

async function request(baseUrl, pathname, options) {
  const response = await fetch(`${baseUrl}${pathname}`, options);
  const body = await response.json();
  assert.equal(response.ok, true, body.message);
  return body;
}

async function run() {
  assert.equal(game.buildDeck().length, 116, 'The standard two-deck shoe should remain intact.');
  assert.equal(game.rankLabel(11), 'J');
  assert.equal(game.rankLabel(13), 'K');

  await new Promise((resolve, reject) => {
    game.server.once('error', reject);
    game.server.listen(0, '127.0.0.1', resolve);
  });

  const { port } = game.server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const joinOptions = name => ({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Daryl', displayName: name })
  });
  const joined = await request(baseUrl, '/api/join', joinOptions('Daryl'));
  const secondDevice = await request(baseUrl, '/api/join', joinOptions('Guest'));
  assert.ok(secondDevice.token, 'A second device can join the same seat.');
  assert.equal('allTime' in joined.state, false, 'All-time scoreboards should not be exposed.');

  const renamed = await request(baseUrl, '/api/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: joined.token, action: 'rename', name: '  Daryl   Guest  ' })
  });
  assert.equal(renamed.state.seats[0].name, 'Daryl Guest');
}

run()
  .then(() => console.log('Five Crowns tests passed.'))
  .finally(() => {
    game.server.close();
  })
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
