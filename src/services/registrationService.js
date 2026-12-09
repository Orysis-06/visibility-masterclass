import {
  supabase,
  isSupabaseConfigured,
  supabaseConfigurationError,
} from '../lib/supabaseClient';

let idempotencyKey = null;
console.log(`Supabase ${supabase}, is Supabase ${isSupabaseConfigured}`);

export function resetRegistrationRequestKey() {
  idempotencyKey = null;
}

export async function submitRegistration(payload) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(supabaseConfigurationError);
  }

  if (!idempotencyKey) {
    idempotencyKey =
      typeof crypto?.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  const { data, error } = await supabase.functions.invoke('register-participant', {
    body: { ...payload, idempotencyKey },
  });

  console.log("The data is: ", data);

  if (error) {
    console.log(`The error is ${error}`)
    const response = error.context;
    const status = response?.status;
    let responseError = '';

    if (response && typeof response.clone === 'function') {
      try {
        const body = await response.clone().json();
        if (typeof body.error === 'string') responseError = body.error;
      } catch {
        responseError = '';
      }
    }

    if (status === 404) {
      throw new Error('The registration service is not available. Please contact the organisers.');
    }
    if (status === 401 || status === 403) {
      throw new Error('Supabase rejected the registration request. Check the project URL and publishable key, and confirm the registration function is deployed for public submissions.');
    }
    if (status === 400 || status === 429) {
      throw new Error(responseError || 'Please check your information and try again.');
    }
    throw new Error('Error occured. It is not your fault, it is ours. Please try again shortly.');
    // throw new Error('The registration service is temporarily unavailable. Please try again shortly.');
  }

  if (!data?.ok) {
    throw new Error(data?.error || 'Your registration could not be submitted.');
  }

  resetRegistrationRequestKey();
  return data;
}
