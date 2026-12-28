import {cp,mkdir,rm,writeFile} from 'node:fs/promises';
import {SERVICES} from '../shared/services.js';
import {renderServicePage} from './service-page.mjs';
await rm('dist',{recursive:true,force:true}); await mkdir('dist');
for(const p of ['index.html','solicitar-proposta.html','privacidade-propostas.html','robots.txt','sitemap.xml','assets','shared']) await cp(p,'dist/'+p,{recursive:true});
for(const service of SERVICES) await writeFile(`dist/${service.slug}.html`,renderServicePage(service,SERVICES));
console.log('Site estático e formulário preparados em dist.');
