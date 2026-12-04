import { uploadPresigned } from '@vercel/blob/client';
import type { CardCustomization } from '../data/cardCustomization';
import { loadCustomAudioUrl } from './mediaUpload';

type ShareMediaKind = 'image' | 'audio';

const extensionByMime: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/avif': 'avif',
  'audio/mpeg': 'mp3',
  'audio/mp4': 'm4a',
  'audio/m4a': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/aac': 'aac',
  'audio/wav': 'wav',
  'audio/ogg': 'ogg',
  'audio/webm': 'webm',
};

const imageLimit = 5 * 1024 * 1024;
const audioLimit = 20 * 1024 * 1024;

function createMediaId(): string {
  if (!globalThis.crypto?.randomUUID) {
    throw new Error('Secure media upload is unavailable in this browser.');
  }
  return globalThis.crypto.randomUUID().replaceAll('-', '');
}

async function uploadInviteMedia(blob: Blob, kind: ShareMediaKind, filenameHint = ''): Promise<string> {
  const rawType = blob.type.toLowerCase();
  const filenameExtension = filenameHint.toLowerCase().split('.').pop() || '';
  const inferredTypeByExtension: Record<string, string> = {
    mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', webm: 'audio/webm',
  };
  const contentType =
    rawType === 'audio/m4a' || rawType === 'audio/x-m4a'
      ? 'audio/mp4'
      : rawType || inferredTypeByExtension[filenameExtension] || '';
  const extension = extensionByMime[contentType] || (contentType !== rawType ? extensionByMime[rawType] : undefined);
  if (!extension || (kind === 'image') !== contentType.startsWith('image/')) {
    throw new Error(`This ${kind} file format cannot be shared. Choose a supported image or audio file.`);
  }
  const maxSize = kind === 'image' ? imageLimit : audioLimit;
  if (!blob.size || blob.size > maxSize) {
    throw new Error(
      kind === 'image'
        ? 'The compressed photo is over 5 MB. Choose a smaller image.'
        : 'The audio file is over 20 MB. Choose a shorter MP3/M4A clip.'
    );
  }

  const id = createMediaId();
  const filename = `${id}.${extension}`;
  const shareUrl = `/api/share-media?code=${encodeURIComponent(filename)}`;
  const uploadBlob = contentType === blob.type ? blob : new Blob([blob], { type: contentType });

  if (import.meta.env.DEV) {
    const response = await fetch(shareUrl, {
      method: 'POST',
      headers: { 'Content-Type': contentType },
      body: uploadBlob,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(typeof result.error === 'string' ? result.error : 'Could not store media for this local invite.');
    }
    return shareUrl;
  }

  const stored = await uploadPresigned(`nimantran-invites/${filename}`, uploadBlob, {
    access: 'public',
    handleUploadUrl: '/api/share-media',
    clientPayload: JSON.stringify({ kind, id, extension }),
    multipart: uploadBlob.size > 5 * 1024 * 1024,
  });
  return stored.url;
}

async function dataUrlToBlob(value: string): Promise<Blob> {
  const response = await fetch(value);
  if (!response.ok) throw new Error('Could not prepare the selected image for sharing.');
  return response.blob();
}

export async function prepareCustomizationMediaForShare(
  customization: CardCustomization
): Promise<CardCustomization> {
  let next = customization;
  let changed = false;

  const patch = (fields: Partial<CardCustomization>) => {
    if (!changed) next = { ...customization };
    Object.assign(next, fields);
    changed = true;
  };

  const photo = customization.couplePhotoUrl?.trim() || '';
  if (photo.startsWith('data:')) {
    patch({ couplePhotoUrl: await uploadInviteMedia(await dataUrlToBlob(photo), 'image') });
  }

  if (customization.events.some((event) => event.image.startsWith('data:'))) {
    const nextEvents = [...(changed ? next.events : customization.events)];
    for (let index = 0; index < nextEvents.length; index += 1) {
      const image = nextEvents[index].image;
      if (!image.startsWith('data:')) continue;
      const url = await uploadInviteMedia(await dataUrlToBlob(image), 'image');
      if (!changed) next = { ...customization };
      if (next.events === customization.events) next.events = [...customization.events];
      next.events[index] = { ...next.events[index], image: url };
      changed = true;
    }
  }

  const audioUrl = customization.songUrl?.trim() || '';
  const audioNeedsShareUpload =
    customization.songAudioKey && (!audioUrl || audioUrl.startsWith('blob:') || audioUrl.startsWith('data:'));
  if (audioNeedsShareUpload) {
    const localAudioUrl = await loadCustomAudioUrl(customization.songAudioKey!);
    if (!localAudioUrl) {
      throw new Error('The uploaded song is only available in the browser where it was selected. Re-upload it before sharing this invite.');
    }
    const response = await fetch(localAudioUrl);
    if (!response.ok) throw new Error('Could not prepare the uploaded song for sharing.');
    patch({ songUrl: await uploadInviteMedia(await response.blob(), 'audio', customization.songFileName || '') });
  } else if (audioUrl.startsWith('data:')) {
    patch({ songUrl: await uploadInviteMedia(await dataUrlToBlob(audioUrl), 'audio') });
  }

  return changed ? { ...next, updatedAt: Date.now() } : customization;
}
