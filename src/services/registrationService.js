const API_ENDPOINT = import.meta.env.VITE_REGISTRATION_API_URL;

export async function submitRegistration(payload) {
  if (!API_ENDPOINT) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    return { demo: true, ok: true };
  }
  const response = await fetch(API_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const message = await response.text().catch(() => '');
    throw new Error(message || 'Your registration could not be submitted. Please try again.');
  }
  return response.json().catch(() => ({ ok: true }));
}
