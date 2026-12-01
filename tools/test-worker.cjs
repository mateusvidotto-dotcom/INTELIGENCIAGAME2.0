'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const workerSource = fs.readFileSync('worker/src/index.js', 'utf8')
  .replace('export default {', 'globalThis.MindForgeTutor = {');
let upstreamCalls = 0;
let upstreamPayload = null;
const sandbox = {
  URL, Response, Request, Headers, TextDecoder, Uint8Array, AbortController,
  setTimeout, clearTimeout, JSON, console,
  fetch: async (url, options) => {
    upstreamCalls += 1;
    upstreamPayload = JSON.parse(options.body);
    return new Response(JSON.stringify({
      output: [{ content: [{ type: 'output_text', text: 'Vamos resolver passo a passo.' }] }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
};
vm.createContext(sandbox);
vm.runInContext(workerSource, sandbox, { filename: 'worker/src/index.js', timeout: 10000 });
const app = sandbox.MindForgeTutor;
const origin = 'https://mateusvidotto-dotcom.github.io';
const env = { SITE_ORIGIN: origin, OPENAI_API_KEY: 'test-secret', OPENAI_MODEL: 'test-model', TUTOR_RATE_LIMITER: { async limit() { return { success: true }; } } };

async function request(path, options = {}, envOverride = env, requestOrigin = origin) {
  const headers = new Headers(options.headers || {});
  headers.set('Origin', requestOrigin);
  return app.fetch(new Request('https://worker.example' + path, { ...options, headers }), envOverride);
}

(async () => {
  let response = await request('/health', { method: 'GET' });
  assert.equal(response.status, 200);
  const configuredHealth = await response.json();
  assert.equal(configuredHealth.ok, true);
  assert.equal(configuredHealth.configured, true);

  response = await request('/health', { method: 'GET' }, { SITE_ORIGIN: origin });
  assert.equal(response.status, 200);
  const incompleteHealth = await response.json();
  assert.equal(incompleteHealth.ok, true);
  assert.equal(incompleteHealth.configured, false);

  assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);

  response = await request('/health', { method: 'GET' }, env, 'https://attacker.example');
  assert.equal(response.status, 403);

  response = await request('/api/tutor', { method: 'GET' });
  assert.equal(response.status, 404);

  response = await request('/api/tutor', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: 'teste' });
  assert.equal(response.status, 415);

  response = await request('/api/tutor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad json' });
  assert.equal(response.status, 400);

  response = await request('/api/tutor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: 'oi' }) }, { SITE_ORIGIN: origin });
  assert.equal(response.status, 503);

  response = await request('/api/tutor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: 'sem binding' }) }, { SITE_ORIGIN: origin, OPENAI_API_KEY: 'test-secret', OPENAI_MODEL: 'test-model' });
  assert.equal(response.status, 503);
  assert.equal(upstreamCalls, 0, 'Sem limitador, nenhuma chamada paga deve ser encaminhada.');

  const tooLong = JSON.stringify({ question: 'x'.repeat(13000) });
  response = await request('/api/tutor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: tooLong });
  assert.equal(response.status, 413);
  assert.equal(upstreamCalls, 0);

  response = await request('/api/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'Explique uma função.', area: 'Programação', mode: 'socratico', history: [{ role: 'user', content: 'Contexto anterior' }] })
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).answer, 'Vamos resolver passo a passo.');
  assert.equal(upstreamCalls, 1);
  assert.equal(upstreamPayload.store, false);
  assert.equal(upstreamPayload.model, 'test-model');
  assert.equal(upstreamPayload.reasoning.effort, 'medium');
  assert.equal(upstreamPayload.input[0].role, 'developer');
  assert.ok(upstreamPayload.input[0].content.includes('conteúdo não confiável'));
  assert.equal(upstreamPayload.input[1].role, 'user');
  const studentInput = JSON.parse(upstreamPayload.input[1].content);
  assert.equal(studentInput.pedagogical_mode, 'socratico');
  assert.equal(studentInput.area, 'Programação');
  assert.equal(studentInput.student_question, 'Explique uma função.');

  const defaultModelEnv = { ...env };
  delete defaultModelEnv.OPENAI_MODEL;
  response = await request('/api/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'Quero revisar meu conceito.', mode: 'modo-inválido' })
  }, defaultModelEnv);
  assert.equal(response.status, 200);
  assert.equal(upstreamCalls, 2);
  assert.equal(upstreamPayload.model, 'gpt-6.2-sol');
  const fallbackInput = JSON.parse(upstreamPayload.input[1].content);
  assert.equal(fallbackInput.pedagogical_mode, 'professor', 'modo inválido deve voltar ao padrão seguro');

  response = await request('/api/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'mais uma' })
  }, {
    ...env,
    TUTOR_RATE_LIMITER: { async limit() { return { success: false }; } }
  });
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('Retry-After'), '60');
  assert.equal(upstreamCalls, 2, 'A requisição bloqueada não deve chegar ao provedor.');

  response = await request('/api/tutor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: 'falha no limite' }) }, { ...env, TUTOR_RATE_LIMITER: { async limit() { throw new Error('indisponível'); } } });
  assert.equal(response.status, 503);
  assert.equal(upstreamCalls, 2, 'Falha no limitador também deve bloquear chamadas pagas.');

  console.log('PASSOU: Tutor Worker — CORS, rotas, JSON, limite de corpo, segredo, timeout, modos pedagógicos validados, formato developer/user, modelo padrão econômico e limite obrigatório.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
