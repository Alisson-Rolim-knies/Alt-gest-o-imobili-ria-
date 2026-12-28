import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SERVICES } from '../shared/services.js';
import { renderServicePage } from '../scripts/service-page.mjs';

const readProjectFile = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('cada serviço está no endereço da Vercel, no sitemap e na página inicial', async () => {
  const [vercel, sitemap, home] = await Promise.all(['vercel.json', 'sitemap.xml', 'index.html'].map(readProjectFile));
  const { rewrites } = JSON.parse(vercel);
  for (const { slug } of SERVICES) {
    assert.ok(rewrites.some(({ source, destination }) => source === `/${slug}` && destination === `/${slug}.html`));
    assert.ok(sitemap.includes(`<loc>https://www.altgestaodecondominios.com/${slug}</loc>`));
    assert.ok(home.includes(`href="/${slug}"`));
  }
});

test('cada página tem título, descrição e endereço próprios e um único h1', () => {
  assert.equal(new Set(SERVICES.map(({ title }) => title)).size, SERVICES.length);
  assert.equal(new Set(SERVICES.map(({ description }) => description)).size, SERVICES.length);
  for (const service of SERVICES) {
    const page = renderServicePage(service, SERVICES);
    assert.equal(page.match(/<h1>/g).length, 1);
    assert.ok(page.includes(`<link rel="canonical" href="https://www.altgestaodecondominios.com/${service.slug}">`));
    const [, jsonLd] = page.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
    assert.equal(JSON.parse(jsonLd)['@graph'][0].name, service.name);
  }
});

test('o texto é escapado antes de entrar no HTML', () => {
  const page = renderServicePage({ ...SERVICES[0], name: '<script>alert(1)</script>' }, SERVICES);
  assert.ok(!page.includes('<script>alert(1)'));
});
