const SITE_URL = 'https://www.altgestaodecondominios.com';
const WHATSAPP_URL = 'https://wa.me/5555991016243';

const HTML_ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (text) => text.replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
const toJsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

function structuredData(service, url) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: service.name,
        description: service.description,
        url,
        areaServed: { '@type': 'City', name: 'Santa Maria' },
        provider: { '@type': 'ProfessionalService', name: 'Alt Gestão de Condomínios', url: `${SITE_URL}/` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: service.name, item: url },
        ],
      },
    ],
  };
}

export function renderServicePage(service, services) {
  const url = `${SITE_URL}/${service.slug}`;
  const title = escapeHtml(service.title);
  const description = escapeHtml(service.description);
  const others = services.filter(({ slug }) => slug !== service.slug);

  return `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <meta name="theme-color" content="#4f2c68">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="pt_BR">
    <meta property="og:site_name" content="Alt Gestão de Condomínios">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${SITE_URL}/assets/img/compartilhar.jpg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${toJsonLd(structuredData(service, url))}</script>
    <link rel="icon" type="image/png" href="/assets/img/simbolo.png">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&amp;family=Manrope:wght@400;500;600;700;800&amp;display=swap">
    <link rel="stylesheet" href="/assets/css/styles.css">
  </head>
  <body>
    <a class="skip" href="#principal">Pular para o conteúdo</a>
    <header>
      <div class="container nav">
        <a class="brand" href="/" aria-label="Alt Gestão, início"><img class="official-logo" src="/assets/img/logo-roxa.png" alt="Alt Gestão de Condomínios" width="500" height="500" decoding="async"></a>
        <button class="menu-toggle" aria-controls="navigation" aria-expanded="false" aria-label="Abrir menu">☰</button>
        <nav id="navigation" aria-label="Navegação principal">
          <a href="/#servicos">Serviços</a>
          <a href="/#sobre">A Alt</a>
          <a href="/#condominios">Condomínios</a>
          <a href="/#contato">Contato</a>
          <a class="client" href="https://web.ucondo.com.br/login.aspx" target="_blank" rel="noopener">Área do cliente</a>
        </nav>
      </div>
    </header>
    <main id="principal">
      <section class="service-hero container">
        <div class="breadcrumb" role="navigation" aria-label="Você está em"><a href="/">Início</a> <span aria-hidden="true">/</span> <span aria-current="page">${escapeHtml(service.name)}</span></div>
        <p class="eyebrow">ALT GESTÃO DE CONDOMÍNIOS · SANTA MARIA/RS</p>
        <h1>${escapeHtml(service.name)} em Santa Maria</h1>
        <p class="lead">${escapeHtml(service.lead)}</p>
        <div class="actions">
          <a class="button primary" href="/solicitar-proposta">Solicitar uma proposta</a>
          <a class="text-link" href="${WHATSAPP_URL}" target="_blank" rel="noopener">Falar pelo WhatsApp</a>
        </div>
      </section>
      <section class="operations">
        <div class="container operations-grid">
          <div>
            <h2>${escapeHtml(service.included.heading)}</h2>
            <ul>
${service.included.items.map((item) => `              <li>${escapeHtml(item)}</li>`).join('\n')}
            </ul>
          </div>
          <div class="service-context">
${service.sections.map(({ heading, text }) => `            <h2>${escapeHtml(heading)}</h2>\n            <p>${escapeHtml(text)}</p>`).join('\n')}
          </div>
        </div>
      </section>
      <section class="section faq container">
        <h2>Dúvidas frequentes</h2>
        <div>
${service.faq.map(({ question, answer }) => `          <details>\n            <summary>${escapeHtml(question)}</summary>\n            <p>${escapeHtml(answer)}</p>\n          </details>`).join('\n')}
        </div>
      </section>
      <section class="container related-services">
        <h2>Outros serviços da Alt</h2>
        <ul>
${others.map(({ slug, name }) => `          <li><a class="text-link" href="/${slug}">${escapeHtml(name)}</a></li>`).join('\n')}
        </ul>
      </section>
    </main>
    <footer>
      <div class="container footer-top">
        <a class="brand" href="/"><img class="official-logo" src="/assets/img/logo-branca.png" alt="Alt Gestão de Condomínios" width="500" height="500" decoding="async"></a>
        <p>Rua André Marques, 653, sala 03 (térreo)<br>Centro · Santa Maria, RS · (55) 99101-6243</p>
        <a href="https://web.ucondo.com.br/login.aspx" target="_blank" rel="noopener">Área do cliente</a>
      </div>
      <div class="container footer-bottom">
        <span>© 2026 Alt Gestão de Condomínios</span>
        <span>CNPJ 48.981.341/0001-11</span>
        <span>Santa Maria · RS</span>
      </div>
    </footer>
    <a class="floating" href="${WHATSAPP_URL}" target="_blank" rel="noopener" aria-label="Conversar com a Alt no WhatsApp">WhatsApp</a>
    <script src="/assets/js/script.js"></script>
  </body>
</html>
`;
}
