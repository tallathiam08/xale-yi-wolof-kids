import { useAudioPlayer } from 'expo-audio';
import { useCallback } from 'react';
import { VOICES } from './voices';

export const hasVoice = (id: string) => id in VOICES;

/** Un seul lecteur pour toute l'appli : speak(id) joue la voix de la phrase. */
export function useSpeaker() {
  const player = useAudioPlayer(null);

  const speak = useCallback(
    (id: string, slow = false): boolean => {
      const src = VOICES[id];
      if (!src) return false;
      try {
        player.replace(src);
        player.setPlaybackRate(slow ? 0.7 : 1);
        player.seekTo(0);
        player.play();
      } catch {}
      return true;
    },
    [player],
  );

  return speak;
}
