import { ensureDatabase } from '../_lib/dbEngine.js';
import { getCoalescedBootstrap } from '../_lib/cacheEngine.js';

export async function onRequestGet({ env, request }) {
  await ensureDatabase(env);
  return getCoalescedBootstrap(env, request);
}
