export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xqpbadbo';

export async function submitFormspree(fields: Record<string, string>): Promise<void> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      },
      body: new URLSearchParams(fields).toString(),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Form submission failed (HTTP ${response.status}). Please try again.`);
    }
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error('Form submission timed out. Please try again.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
