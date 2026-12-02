// Liga o Sentry no servidor Node.js. Pode ser chamado de novo depois de salvar o DSN no painel.
import * as Sentry from '@sentry/nextjs';
import { getMonitoring, sentryOptions } from './monitoring';

let activeDsn = '';
export async function startServerMonitoring() {
  const m = await getMonitoring();
  if (!m.dsn || m.dsn === activeDsn) return Boolean(activeDsn);
  Sentry.init({
    ...sentryOptions(m),
    // Não envia cookies nem cabeçalhos de autenticação do painel.
    beforeSend(event) {
      if (event.request) {
        delete event.request.cookies;
        if (event.request.headers) for (const h of Object.keys(event.request.headers)) if (/cookie|authorization/i.test(h)) delete event.request.headers[h];
      }
      return event;
    },
  });
  activeDsn = m.dsn;
  return true;
}
export async function sendServerTest(user) {
  if (!(await startServerMonitoring())) return false;
  Sentry.captureException(new Error(`Teste do painel Grupo Forte (enviado por ${user.name})`), { tags: { origem: 'teste-do-painel' } });
  return Sentry.flush(5000);
}
