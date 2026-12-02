// Ponto de entrada de observabilidade do Next.js: liga o Sentry ao iniciar o servidor
// e envia ao Sentry os erros das páginas e rotas.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  try {
    const { startServerMonitoring } = await import('./lib/monitoring-server');
    await startServerMonitoring();
  } catch (e) {
    console.error('Monitoramento: não foi possível ligar o Sentry:', e.message);
  }
}

export async function onRequestError(error, request, context) {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const Sentry = await import('@sentry/nextjs');
  if (Sentry.getClient()) Sentry.captureRequestError(error, request, context);
}
