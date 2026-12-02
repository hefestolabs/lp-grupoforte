// Monitoramento de erros e desempenho com o Sentry (o SDK usa OpenTelemetry por baixo).
// O DSN vem da variável SENTRY_DSN ou do painel (tela do administrador). Sem DSN, nada é enviado.
import { kvGet, kvSet } from './store';

const DSN = /^https:\/\/[0-9a-f]{16,64}@[a-z0-9.-]+\.(sentry\.io|ingest\.[a-z]+\.sentry\.io|[a-z0-9.-]+)\/\d+$/i;
const TEST_DSN = /^http:\/\/[0-9a-f]{16,64}@127\.0\.0\.1:\d+\/\d+$/;
let cache = { at: 0, value: null };

export async function getMonitoring() {
  if (cache.value && Date.now() - cache.at < 60000) return cache.value;
  let saved = {};
  try {
    saved = (await kvGet('monitoramento')) || {};
  } catch {}
  const value = {
    dsn: process.env.SENTRY_DSN || saved.dsn || '',
    fromEnv: Boolean(process.env.SENTRY_DSN),
    environment: process.env.SENTRY_ENVIRONMENT || 'producao',
    tracesSampleRate: Number.isFinite(saved.traces) ? saved.traces : 0.1,
  };
  cache = { at: Date.now(), value };
  return value;
}

export async function saveMonitoring({ dsn, traces }) {
  const next = { ...((await kvGet('monitoramento')) || {}) };
  if (typeof dsn === 'string') {
    const d = dsn.trim();
    const testOk = process.env.SENTRY_TEST_DSN === '1' && TEST_DSN.test(d);
    if (d && !DSN.test(d) && !testOk)
      throw new Error('DSN inválido. Copie em Sentry → Settings → Projects → (projeto) → Client Keys (DSN). Ex.: https://abc123…@o123.ingest.us.sentry.io/456');
    next.dsn = d;
  }
  if (traces !== undefined) {
    const t = Number(traces);
    if (!Number.isFinite(t) || t < 0 || t > 1) throw new Error('A amostragem de desempenho vai de 0 a 1.');
    next.traces = t;
  }
  await kvSet('monitoramento', next);
  cache = { at: 0, value: null };
  return getMonitoring();
}

// Visão para a tela do administrador (o DSN não é segredo: ele também vai para o navegador).
export async function publicMonitoring() {
  const m = await getMonitoring();
  return { dsn: m.dsn, fromEnv: m.fromEnv, environment: m.environment, traces: m.tracesSampleRate, enabled: Boolean(m.dsn) };
}

// Nada de dados pessoais nem de sessão: sem cookies, cabeçalhos, corpo das requisições (o login leva senha) e usuário.
const PRIVACY = { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [] };

// Configuração comum do Sentry no servidor e no navegador: sem dados pessoais.
export function sentryOptions(m) {
  return { dsn: m.dsn, environment: m.environment, tracesSampleRate: m.tracesSampleRate, sendDefaultPii: false, dataCollection: PRIVACY };
}
