const shareLinkRequests = new Map<string, Promise<string>>();

const isInviteUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'www.invitationcards.site' && url.pathname.startsWith('/invites/');
  } catch {
    return false;
  }
};

export async function createShortInviteUrl(inviteUrl: string): Promise<string> {
  if (!isInviteUrl(inviteUrl)) throw new Error('Invalid invite link.');

  const cached = shareLinkRequests.get(inviteUrl);
  if (cached) return cached;

  const request = fetch('/api/share-link', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: inviteUrl }),
  }).then(async (response) => {
    const result = await response.json().catch(() => ({}));
    if (!response.ok || typeof result.url !== 'string') {
      throw new Error(typeof result.error === 'string' ? result.error : 'Could not create a short invite link.');
    }
    return result.url as string;
  });

  shareLinkRequests.set(inviteUrl, request);
  try {
    return await request;
  } catch (error) {
    shareLinkRequests.delete(inviteUrl);
    throw error;
  }
}
