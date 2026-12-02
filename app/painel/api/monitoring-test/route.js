import { fail, guard, json } from '@/lib/api';
import { sendServerTest } from '@/lib/monitoring-server';

export async function POST() {
  const g = await guard({ admin: true });
  if (g.error) return g.error;
  const sent = await sendServerTest(g.user).catch(() => false);
  if (!sent) return fail('O Sentry não confirmou o recebimento. Confira o DSN e tente de novo.', 502);
  return json({ ok: true });
}
