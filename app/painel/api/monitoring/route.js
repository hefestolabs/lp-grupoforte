import { adminRead, body, fail, guard, json } from '@/lib/api';
import { publicMonitoring, saveMonitoring } from '@/lib/monitoring';
import { startServerMonitoring } from '@/lib/monitoring-server';

export async function GET() {
  const g = await adminRead();
  if (g.error) return g.error;
  return json(await publicMonitoring());
}
export async function PUT(req) {
  const g = await guard({ admin: true });
  if (g.error) return g.error;
  try {
    await saveMonitoring(await body(req));
    await startServerMonitoring();
  } catch (e) {
    return fail(e.message);
  }
  return json({ ok: true, ...(await publicMonitoring()) });
}
