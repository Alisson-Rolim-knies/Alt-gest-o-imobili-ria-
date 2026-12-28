# Site da Alt Gestão de Condomínios

Site institucional estático, com um formulário de proposta que grava a solicitação no banco e envia o PDF por e-mail. Publicado na Vercel em https://www.altgestaodecondominios.com. Cada alteração na branch `main` gera uma nova publicação.

## Onde fica cada coisa

- `index.html`: página inicial.
- `solicitar-proposta.html` e `assets/js/propostas.js`: formulário de proposta.
- `shared/services.js`: textos das páginas de serviço, geradas na publicação por `scripts/service-page.mjs`. Uma página nova também precisa do endereço em `vercel.json` e `sitemap.xml`.
- `privacidade-propostas.html`: aviso de privacidade do formulário. Ao mudar o texto, atualize a versão gravada em `server/store.js`.
- `assets/`: estilos, scripts e imagens.
- `shared/proposal.js`: perguntas e validação usadas no navegador e no servidor.
- `api/` e `server/`: recebimento da proposta, banco, PDF e e-mail.
- `robots.txt` e `sitemap.xml`: orientação para os buscadores.
- `.claude/agents/`: agentes de gestão de projetos, arquitetura, segurança, QA, marketing/tráfego e suporte.

A configuração do banco, do e-mail e das variáveis de ambiente está em `VERCEL-PROPOSTAS.md`.

## Rodar no computador

Requer Node 22 ou superior.

```sh
npm install
npm run build
npm test
npm run dev
```

Abra http://localhost:3000. Depois de alterar uma página, rode `npm run build` de novo.

## Trocar fotos do carrossel

Inclua a imagem em `assets/img/`, ajuste a foto e o botão correspondente em `index.html` (e o total em `--carousel-total`) e a lista de nomes em `assets/js/script.js`, sempre na mesma ordem.

Nunca coloque senhas, chaves ou arquivos `.env` no repositório: ele é público.
