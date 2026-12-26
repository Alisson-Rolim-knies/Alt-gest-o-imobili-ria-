import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHandler} from '../api/limpar-propostas.js';
import {RETENTION_DAYS} from '../server/store.js';

function call(handler, req) {
  const res = {setHeader() {}, end(body) { this.body = JSON.parse(body); }};
  return handler({headers: {}, method: 'GET', ...req}, res).then(() => res);
}
test('limpeza diária apaga e não revela quantidades', async () => {
  let calls = 0;
  const res = await call(createHandler(() => ({purge: async () => { calls++; return 3; }})), {});
  assert.equal(res.statusCode, 200); assert.equal(calls, 1); assert.deepEqual(res.body, {ok: true});
});
test('limpeza recusa outros métodos, segredo errado e avisa falha do banco', async () => {
  let calls = 0;
  const handler = createHandler(() => ({purge: async () => { calls++; throw new Error('banco'); }}));
  assert.equal((await call(handler, {method: 'POST'})).statusCode, 405);
  process.env.CRON_SECRET = 'segredo-de-teste';
  try { assert.equal((await call(handler, {})).statusCode, 403); } finally { delete process.env.CRON_SECRET; }
  assert.equal(calls, 0);
  assert.equal((await call(handler, {})).statusCode, 503);
});
test('aviso de privacidade informa o mesmo prazo usado na limpeza', async () => {
  const page = await readFile(new URL('../privacidade-propostas.html', import.meta.url), 'utf8');
  assert.ok(page.includes(`por ${RETENTION_DAYS} dias`));
});
