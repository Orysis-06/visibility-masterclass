import { createClient } from '@supabase/supabase-js';

const configuredUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
const supabaseUrl = configuredUrl
  ?.replace(/\/+$/, '')
  .replace(/\/rest\/v1$/i, '');

function isProjectRootUrl(value) {
  try {
    const url = new URL(value);
    return (
      ['http:', 'https:'].includes(url.protocol) &&
      url.pathname === '/' &&
      !url.search &&
      !url.hash
    );
  } catch {
    return false;
  }
}

export let supabaseConfigurationError = '';

if (!configuredUrl) {
  supabaseConfigurationError = 'Supabase project URL is missing. Set VITE_SUPABASE_URL and restart the Vite server.';
} else if (!supabaseAnonKey) {
  supabaseConfigurationError = 'Supabase publishable/anon key is missing. Set VITE_SUPABASE_ANON_KEY and restart the Vite server.';
} else if (
  configuredUrl.includes('YOUR_PROJECT_REF') ||
  supabaseAnonKey.includes('YOUR_SUPABASE')
) {
  supabaseConfigurationError = 'Replace the Supabase placeholders in your .env file and restart the Vite server.';
} else if (!isProjectRootUrl(supabaseUrl)) {
  supabaseConfigurationError = 'VITE_SUPABASE_URL must be the Supabase project root URL, not an API endpoint.';
}

export const isSupabaseConfigured = !supabaseConfigurationError;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
