import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigurationError,
} from "../lib/supabaseClient";

function getClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(supabaseConfigurationError);
  }
  return supabase;
}

async function isActiveOrganiser(client, user) {
  const { data: admin, error } = await client
    .from("admin_users")
    .select("id, email, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to verify organiser access. Please try again.");
  }

  const authEmail = user.email?.trim().toLowerCase();
  return Boolean(
    admin?.is_active &&
      authEmail &&
      admin.email.trim().toLowerCase() === authEmail,
  );
}

async function clearSession(client) {
  const { error } = await client.auth.signOut();
  if (error) {
    throw new Error("Unable to end the unauthorised session.");
  }
}

export async function signInOrganiser(email, password) {
  const client = getClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    if (error.status === 400 || error.status === 401) {
      throw new Error("Email or password is incorrect.");
    }
    throw new Error("Unable to sign in. Please try again.");
  }

  if (!data.user) {
    await clearSession(client);
    throw new Error("Authentication did not return a user.");
  }

  let authorised;
  try {
    authorised = await isActiveOrganiser(client, data.user);
  } catch (verificationError) {
    await clearSession(client);
    throw verificationError;
  }

  if (!authorised) {
    await clearSession(client);
    throw new Error("This account is not authorised to access the dashboard.");
  }

  return data.user;
}

export async function restoreOrganiserSession() {
  const client = getClient();
  const { data, error } = await client.auth.getSession();
  if (error) {
    throw new Error("Unable to restore the organiser session.");
  }
  if (!data.session) return null;

  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError) {
    if (userError.status === 401 || userError.status === 403) {
      await clearSession(client);
      return null;
    }
    throw new Error("Unable to verify the organiser session.");
  }
  if (!userData.user) {
    await clearSession(client);
    return null;
  }

  const authorised = await isActiveOrganiser(client, userData.user);
  if (!authorised) {
    await clearSession(client);
    return null;
  }

  return userData.user;
}

export async function signOutOrganiser() {
  const client = getClient();
  const { error } = await client.auth.signOut();
  if (error) {
    throw new Error("Unable to sign out. Please try again.");
  }
}
