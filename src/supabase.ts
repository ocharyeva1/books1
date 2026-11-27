import { createClient } from '@supabase/supabase-js';

// The publishable key is public by design: all data is protected by row level security in the database.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://rcvpxtynthnjndkcljmm.supabase.co';
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_YwOOKxYr1lZZMzTdQ3rH3A_4jkk1rxm';

export const SUPABASE_URL = url;
export const sb = createClient(url, key, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } });

/** Address of the site itself, without the #/route part: used for email sign-in links. */
export const siteUrl = () => window.location.origin + window.location.pathname;
