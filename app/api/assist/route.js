import { reviewCase } from '../../../lib/assist.mjs';

// Keep this first, unauthenticated pilot local until officer login is connected.
export async function POST() {
  if (process.env.NODE_ENV !== 'development') return Response.json({error:'local_only'}, {status:403});
  try {
    return Response.json(await reviewCase());
  } catch (error) {
    return Response.json({error: error.message === 'missing_key' ? 'missing_key' : 'unavailable'}, {status:503});
  }
}
