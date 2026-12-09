import { supabase } from '@/integrations/supabase/client';
import { readAuthSnapshot } from './auth';

/** Demo opts into the smaller public budget; real-account limits require a verified bearer. */
export async function authHeaders(): Promise<Record<string, string>> {
  if (readAuthSnapshot()?.mode === 'demo') return { 'X-Uptrend-AI-Mode': 'demo' };
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}
