'use client';
import { useEffect } from 'react';

// Liga o Sentry no navegador só quando há DSN, carregando o SDK depois da página (não pesa no carregamento).
export default function SentryBrowser({ dsn, environment, traces }) {
  useEffect(() => {
    if (!dsn) return;
    let cancel = false;
    const start = () =>
      import('@sentry/nextjs').then((Sentry) => {
        if (cancel || Sentry.getClient()) return;
        Sentry.init({
          dsn,
          environment,
          tracesSampleRate: traces,
          sendDefaultPii: false,
          dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [] },
          integrations: [Sentry.browserTracingIntegration()],
        });
      });
    const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 4000 }) : setTimeout(start, 1500);
    return () => {
      cancel = true;
      if (window.cancelIdleCallback && window.requestIdleCallback) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, [dsn, environment, traces]);
  return null;
}
