import { router } from 'expo-router';
import type { MediaType } from '@/lib/types';

export const openTitle = (type: MediaType, id: number) =>
  router.push({ pathname: '/title/[type]/[id]', params: { type, id: String(id) } });

export const play = (type: MediaType, id: number, season?: number, episode?: number) =>
  router.push({
    pathname: '/play/[type]/[id]',
    params: type === 'tv' ? { type, id: String(id), season: String(season ?? 1), episode: String(episode ?? 1) } : { type, id: String(id) },
  });
