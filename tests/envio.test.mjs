import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {validateSubmission} from '../server/service.js';
import {clientNetwork, originAllowed} from '../server/http.js';

const answers = {condominio: 'Condomínio de teste', cidade: 'Santa Maria / RS', unidades_total: '20', responsavel: 'Responsável de teste', telefone: '(55) 99999-1111', email: 'teste@example.com'};
const body = extra => ({formVersion: 2, answers, consent: true, submissionKey: randomUUID(), website: '', ...extra});

test('relógio do aparelho adiantado não impede o envio', () => {
  assert.ok(validateSubmission(body({elapsedMs: 60000})));
  assert.ok(validateSubmission(body({startedAt: Date.now() + 300000})));
});
test('envio rápido demais ou sem tempo informado é recusado', () => {
  assert.throws(() => validateSubmission(body({elapsedMs: 500})));
  assert.throws(() => validateSubmission(body({startedAt: Date.now()})));
  assert.throws(() => validateSubmission(body({})));
});
test('telefone sem DDD válido e e-mail malformado são recusados', () => {
  for (const change of [{telefone: '(00) 00000-0000'}, {email: 'a@b.co,'}, {email: 'a@b'}])
    assert.throws(() => validateSubmission(body({elapsedMs: 60000, answers: {...answers, ...change}})));
});
test('quebra de linha em campo curto vira espaço', () => {
  const result = validateSubmission(body({elapsedMs: 60000, answers: {...answers, condominio: 'Residencial\nTeste'}}));
  assert.equal(result.condominio, 'Residencial Teste');
});
test('limite de envios agrupa a mesma rede IPv6', () => {
  assert.equal(clientNetwork('2001:db8:1:2::1'), clientNetwork('2001:0db8:1:2:ffff::9'));
  assert.notEqual(clientNetwork('2001:db8:1:2::1'), clientNetwork('2001:db8:1:3::1'));
  assert.equal(clientNetwork('203.0.113.7'), '203.0.113.7');
  assert.equal(clientNetwork('::ffff:203.0.113.7'), '::ffff:203.0.113.7');
});
test('origem aceita o domínio com e sem www e recusa outros', () => {
  const previous = process.env.ALT_SITE_URL;
  process.env.ALT_SITE_URL = 'https://www.exemplo.com.br';
  const allowed = origin => originAllowed({headers: {origin}});
  try {
    assert.ok(allowed('https://www.exemplo.com.br'));
    assert.ok(allowed('https://exemplo.com.br'));
    assert.ok(!allowed('https://exemplo.com.br.outro.com'));
    assert.ok(!allowed(undefined));
  } finally {
    if (previous === undefined) delete process.env.ALT_SITE_URL; else process.env.ALT_SITE_URL = previous;
  }
});
