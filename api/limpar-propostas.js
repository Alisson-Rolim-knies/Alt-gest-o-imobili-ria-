import {createStore} from '../server/store.js';
import {reply} from '../server/http.js';

// Chamada uma vez por dia pela Vercel (vercel.json). Só apaga solicitações com prazo vencido
// e não recebe parâmetros, por isso funciona sem segredo. Se CRON_SECRET existir, ele é exigido.
export function createHandler(openStore) {
  return async function handler(req, res) {
    if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return reply(res, 405, {error: 'Método não permitido.'}); }
    const secret = process.env.CRON_SECRET;
    if (secret && req.headers.authorization !== `Bearer ${secret}`) return reply(res, 403, {error: 'Acesso restrito.'});
    try {
      console.log('Propostas apagadas por prazo:', await openStore().purge());
      return reply(res, 200, {ok: true});
    } catch {
      console.error('Falha ao apagar propostas com prazo vencido');
      return reply(res, 503, {error: 'Não foi possível concluir a limpeza.'});
    }
  };
}
export default createHandler(() => createStore(process.env.DATABASE_URL));
