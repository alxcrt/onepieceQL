import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import { getInfoFromAside, getPageHtml, mapSlowly, wait } from './utils';

test('the API answer and the HTML parser preserve character metadata without live wiki traffic', async () => {
  const original = axios.defaults.adapter;
  axios.defaults.adapter = async config => ({config, status: 200, statusText: 'OK', headers: {}, data: { parse: { text: `
    <div><p>Monkey D. Luffy[1] is a pirate.</p></div>
    <aside><img src="https://fixture.invalid/luffy.png/revision/latest"><section><h2>Statistics</h2>
      <div><h3>Romanized Name:</h3><div>Monkey D. Luffy[2]</div></div>
      <div><h3>Affiliations:</h3><div><ul><li>Straw Hat Pirates[3]</li><li>Grand Fleet</li></ul></div></div>
    </section></aside>` } }});
  try {
    const parsed = await getInfoFromAside('/wiki/Character') as any;
    assert.equal(parsed.description, 'Monkey D. Luffy is a pirate.');
    assert.equal(parsed.image, 'https://fixture.invalid/luffy.png');
    assert.equal(parsed.Statistics['Romanized Name'], 'Monkey D. Luffy');
    assert.deepEqual(parsed.Statistics.Affiliations, ['Straw Hat Pirates', 'Grand Fleet']);
  } finally { axios.defaults.adapter = original; }
});

test('a page name in a link reaches the API decoded, and a failing wiki is tried again', async () => {
  const original = axios.defaults.adapter;
  const asked: string[] = [];
  axios.defaults.adapter = async config => {
    asked.push(config.params.page);
    if (asked.length === 1) throw new Error('busy');
    return {config, status: 200, statusText: 'OK', headers: {}, data: { parse: { text: 'hello' } }};
  };
  try {
    assert.equal(await getPageHtml('/wiki/Sh%C5%8Djo#History'), 'hello');
    assert.deepEqual(asked, ['Shōjo', 'Shōjo']);
  } finally { axios.defaults.adapter = original; }
});

test('mapSlowly keeps the order', async () => {
  assert.deepEqual(await mapSlowly([3, 1, 2], async n => { await wait(n * 5); return n * 10; }, { delay: 0 }), [30, 10, 20]);
});
