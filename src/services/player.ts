import axios from '../axios';
import type { Pagination } from '../interfaces/api';
import { Device } from '../interfaces/devices';
import type { PlayHistoryObject } from '../interfaces/player';

/**
 * @description Get information about the user’s current playback state.
 */
const fetchPlaybackState = async () => {
  try {
    const response = await axios.get('/me/player');
    return response.data;
  } catch (e) {
    return null;
  }
};

/**
 * @description Transfer playback to a new device.
 */
const transferPlayback = async (deviceId: string) => {
  try {
    await axios.put('/me/player', { device_ids: [deviceId] });
  } catch (e: any) {
    if (e.response && e.response.status === 403) {
      console.warn('Transfer ignored: 403 Forbidden (likely not Premium or transient error)');
    } else {
      console.error('Transfer playback failed', e);
    }
  }
};

/**
 * @description Get available devices.
 */
const getAvailableDevices = async () => {
  try {
    const response = await axios.get<{ devices: Device[] }>('/me/player/devices');
    return response.data;
  } catch (e) {
    console.error('Failed to get devices', e);
    return { devices: [] };
  }
};

/**
 * @description Start or resume playback.
 */
const startPlayback = async (
  body: { context_uri?: string; uris?: string[]; offset?: { position: number } } = {}
) => {
  try {
    await axios.put('/me/player/play', body);
  } catch (e: any) {
    // Ignore 403 errors to prevent app crash
    if (e.response && e.response.status === 403) {
      console.warn('Play ignored: No active device found yet.');
    } else {
      console.error('Start playback failed', e);
    }
  }
};

/**
 * @description Pause playback.
 */
const pausePlayback = async () => {
  try {
    await axios.put('/me/player/pause');
  } catch (e: any) {
    if (e.response && e.response.status === 403) return;
    console.error(e);
  }
};

/**
 * @description Skip to next track.
 */
const nextTrack = async () => {
  try {
    await axios.post('/me/player/next');
  } catch (e: any) {
    if (e.response && e.response.status === 403) return;
    console.error(e);
  }
};

/**
 * @description Skip to previous track.
 */
const previousTrack = async () => {
  try {
    await axios.post('/me/player/previous');
  } catch (e: any) {
    if (e.response && e.response.status === 403) return;
    console.error(e);
  }
};

/**
 * @description Seek to position.
 */
const seekToPosition = async (position_ms: number) => {
  try {
    await axios.put('/me/player/seek', {}, { params: { position_ms } });
  } catch (e: any) {
    if (e.response && e.response.status === 403) return;
    console.error(e);
  }
};

/**
 * @description Set repeat mode.
 */
const setRepeatMode = async (state: 'track' | 'context' | 'off') => {
  try {
    await axios.put('/me/player/repeat', {}, { params: { state } });
  } catch (e: any) {
    if (e.response && e.response.status === 403) return;
    console.error(e);
  }
};

/**
 * @description Set volume. THIS WAS CAUSING YOUR CRASH.
 */
const setVolume = async (volume_percent: number) => {
  try {
    await axios.put('/me/player/volume', {}, { params: { volume_percent } });
  } catch (e: any) {
    // We silently ignore 403 errors here so the app doesn't crash on load
    if (e.response && e.response.status === 403) {
      console.warn('Volume set ignored: Device not active yet.');
      return;
    }
    console.error(e);
  }
};

/**
 * @description Toggle shuffle.
 */
const toggleShuffle = async (state: boolean) => {
  try {
    await axios.put('/me/player/shuffle', {}, { params: { state } });
  } catch (e: any) {
    if (e.response && e.response.status === 403) return;
    console.error(e);
  }
};

/**
 * @description Add to queue.
 */
const addToQueue = async (uri: string) => {
  try {
    await axios.post('/me/player/queue', {}, { params: { uri } });
  } catch (e: any) {
    if (e.response && e.response.status === 403) return;
    console.error(e);
  }
};

/**
 * @description Get recently played.
 */
const getRecentlyPlayed = async (params: { limit?: number; after?: number; before?: number }) => {
  try {
    const response = await axios.get<Pagination<PlayHistoryObject>>('/me/player/recently-played', {
      params,
    });
    return response.data;
  } catch (e) {
    return { items: [], limit: 0, next: null, cursors: { after: '', before: '' }, total: 0, href: '' };
  }
};

export const playerService = {
  addToQueue,
  fetchPlaybackState,
  transferPlayback,
  startPlayback,
  pausePlayback,
  nextTrack,
  previousTrack,
  setRepeatMode,
  setVolume,
  toggleShuffle,
  seekToPosition,
  getRecentlyPlayed,
  getAvailableDevices,
};