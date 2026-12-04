const INVITE_AUDIO_FOCUS_EVENT = 'nimantran:invite-audio-focus';

/**
 * Give one invitation preview exclusive audio ownership. Passing null pauses
 * every currently playing invitation, such as when a preview modal opens.
 */
export const setActiveInviteAudioOwner = (ownerId: string | null): void => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<string | null>(INVITE_AUDIO_FOCUS_EVENT, { detail: ownerId }));
};

export const subscribeToInviteAudioFocus = (
  instanceId: string,
  onPause: () => void,
): (() => void) => {
  if (typeof window === 'undefined') return () => undefined;

  const handleFocusChange = (event: Event) => {
    const ownerId = (event as CustomEvent<string | null>).detail ?? null;
    if (ownerId !== instanceId) onPause();
  };

  window.addEventListener(INVITE_AUDIO_FOCUS_EVENT, handleFocusChange);
  return () => window.removeEventListener(INVITE_AUDIO_FOCUS_EVENT, handleFocusChange);
};
