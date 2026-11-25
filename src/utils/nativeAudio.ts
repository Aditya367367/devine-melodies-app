import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform, Alert } from 'react-native';
import { Track } from '../types/music';

// Detect if running inside Expo Go client vs standalone / custom dev client
const isExpoGo =
  Constants.appOwnership === 'expo' ||
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
  (Constants as any).executionEnvironment === 'storeClient';

let notificationPermissionGranted = false;

// Free ambient audio samples for preview
const SAMPLE_AUDIO_URLS: Record<string, string> = {
  'trk-01': 'https://actions.google.com/sounds/v1/ambiences/humming_meditation.ogg',
  'trk-02': 'https://actions.google.com/sounds/v1/ambiences/tibetan_singing_bowl.ogg',
  'trk-03': 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
  'trk-04': 'https://actions.google.com/sounds/v1/ambiences/desert_wind.ogg',
  'default': 'https://actions.google.com/sounds/v1/ambiences/humming_meditation.ogg',
};

type PlaybackListener = (status: {
  isPlaying: boolean;
  positionMillis: number;
  durationMillis: number;
  progressPercent: number;
  currentTrackId?: string;
}) => void;

class NativeAudioEngine {
  private player: any = null;
  private currentTrackId: string | null = null;
  private currentTrack: Track | null = null;
  private listeners: Set<PlaybackListener> = new Set();
  private _isPlaying: boolean = false;
  private elapsedSeconds: number = 0;
  private tickTimer: ReturnType<typeof setInterval> | null = null;
  private audioReady: boolean = false;
  private miniPlayerVisible: boolean = false;

  get isPlaying() {
    return this._isPlaying;
  }

  get isMiniPlayerVisible() {
    return this.miniPlayerVisible;
  }

  // ─── Permissions ──────────────────────────────────────────
  public async initAudioAndPermissions() {
    try {
      const expoAudio = require('expo-audio');

      // 1) Request POST_NOTIFICATIONS permission (Android 13+)
      if (Platform.OS === 'android' && expoAudio.requestNotificationPermissionsAsync) {
        const result = await expoAudio.requestNotificationPermissionsAsync().catch(() => null);
        console.log('Notification permission result:', result);
        notificationPermissionGranted = Boolean(result?.granted);
      }

      // 2) Set audio mode for background play
      // Only enable background playback if notification permission is granted AND not running in Expo Go
      if (expoAudio.setAudioModeAsync) {
        await expoAudio.setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: !isExpoGo && notificationPermissionGranted,
          interruptionMode: 'doNotMix',
        }).catch(() => { });
      }
    } catch (e) {
      console.warn('Audio init error (expected in web):', e);
    }
  }

  // ─── Listeners ────────────────────────────────────────────
  public subscribe(listener: PlaybackListener) {
    this.listeners.add(listener);
    // Immediately emit current state
    listener(this.buildStatus());
    return () => { this.listeners.delete(listener); };
  }

  private buildStatus() {
    const totalSec = this.currentTrack?.durationSec || 300;
    return {
      isPlaying: this._isPlaying,
      positionMillis: this.elapsedSeconds * 1000,
      durationMillis: totalSec * 1000,
      progressPercent: totalSec > 0 ? Math.min(100, (this.elapsedSeconds / totalSec) * 100) : 0,
      currentTrackId: this.currentTrack?.id,
    };
  }

  private emit() {
    const status = this.buildStatus();
    this.listeners.forEach(fn => fn(status));
  }

  // ─── Timer for progress bar ───────────────────────────────
  private startTick() {
    this.stopTick();
    this.tickTimer = setInterval(() => {
      if (!this._isPlaying || !this.currentTrack) return;
      this.elapsedSeconds += 1;
      if (this.elapsedSeconds >= this.currentTrack.durationSec) {
        this.elapsedSeconds = 0;
      }
      this.emit();
    }, 1000);
  }

  private stopTick() {
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }

  // ─── Core: Play a new track ───────────────────────────────
  public playTrack(track: Track) {
    this.miniPlayerVisible = true;
    this.currentTrack = track;
    this.currentTrackId = track.id;
    this.elapsedSeconds = 0;
    this._isPlaying = true;

    // Instant UI update
    this.startTick();
    this.emit();

    // Create native player async (non-blocking)
    this.createNativePlayer(track);
  }

  private async createNativePlayer(track: Track) {
    const audioUrl = track.audioUrl || SAMPLE_AUDIO_URLS[track.id] || SAMPLE_AUDIO_URLS['default'];
    try {
      const expoAudio = require('expo-audio');

      // Dispose old player
      if (this.player) {
        try { this.player.pause?.(); } catch { }
        try { this.player.release?.(); } catch { }
        this.player = null;
      }

      const player = expoAudio.createAudioPlayer({ uri: audioUrl });
      this.player = player;
      this.audioReady = true;

      // Lock screen controls — only when running as standalone build with notification permission granted
      if (!isExpoGo && notificationPermissionGranted && typeof player.setActiveForLockScreen === 'function') {
        try {
          player.setActiveForLockScreen(true, {
            title: track.title,
            artist: track.artistDisplay,
            albumTitle: track.albumTitle,
          }, {
            showNextTrack: true,
            showPreviousTrack: true,
            showSeekForward: true,
            showSeekBackward: true,
          });
        } catch { }
      }

      player.play();

      // Listen for real playback status from the native engine
      player.addListener?.('playbackStatusUpdate', (status: any) => {
        if (!status || this.currentTrack?.id !== track.id) return;
        const currentSec = typeof status.currentTime === 'number' ? Math.floor(status.currentTime) : this.elapsedSeconds;
        const dur = typeof status.duration === 'number' && status.duration > 0 ? Math.floor(status.duration) : track.durationSec;
        const playing = typeof status.playing === 'boolean' ? status.playing : this._isPlaying;
        this.elapsedSeconds = currentSec;
        this._isPlaying = playing;
        this.emit();
      });

    } catch (err) {
      console.warn('Native player creation failed (audio will use timer only):', err);
      this.audioReady = false;
    }
  }

  // ─── Core: Toggle play / pause ────────────────────────────
  public togglePlayPause() {
    if (!this.currentTrack) return;

    this._isPlaying = !this._isPlaying;

    if (this._isPlaying) {
      this.startTick();
    } else {
      this.stopTick();
    }

    // Instant UI
    this.emit();

    // Sync native player
    if (this.player && this.audioReady) {
      try {
        if (this._isPlaying) {
          this.player.play?.();
        } else {
          this.player.pause?.();
        }
      } catch { }
    }
  }

  // ─── Seek ─────────────────────────────────────────────────
  public seekTo(percent: number) {
    if (!this.currentTrack) return;
    this.elapsedSeconds = Math.floor((percent / 100) * this.currentTrack.durationSec);
    this.emit();
    if (this.player && this.audioReady) {
      try { this.player.seekTo?.(this.elapsedSeconds); } catch { }
    }
  }

  // ─── Hide mini-player ─────────────────────────────────────
  public closeMiniPlayer() {
    this._isPlaying = false;
    this.miniPlayerVisible = false;
    this.stopTick();
    this.emit();
    if (this.player && this.audioReady) {
      try { this.player.pause?.(); } catch { }
    }
  }
}

export const nativeAudio = new NativeAudioEngine();
