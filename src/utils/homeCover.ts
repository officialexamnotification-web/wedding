import type { SyntheticEvent } from 'react';
import type { InviteTheme } from '../data/studioData';

// Homepage only. Full invitations, sharing and the editor keep their original media.
const origin = 'https://home-covers-v1.wedding-media-3ks.pages.dev';

export function homeCover(theme: Pick<InviteTheme, 'id' | 'image' | 'coverPosterUrl'>) {
  const base = (theme.id === 'dilli-bioscope' ? 'https://dilli45.wedding-media-3ks.pages.dev' : origin) + '/' + theme.id;
  const original = theme.coverPosterUrl || theme.image;
  return {
    src: base + '.webp',
    srcSet: base + '-sm.webp 400w, ' + base + '.webp 600w',
    sizes: '(max-width: 640px) 380px, 600px',
    onError(event: SyntheticEvent<HTMLImageElement>) {
      const img = event.currentTarget;
      if (!img.hasAttribute('srcset')) return;
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.src = original;
    },
  };
}
