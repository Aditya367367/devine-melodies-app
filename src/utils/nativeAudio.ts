import { Platform } from 'react-native';
import { Track } from '../types/music';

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
  private audioModeConfigured: boolean = false;
  private notificationPermissionRequested: boolean = false;
  private playbackRequestId: number = 0;

  get isPlaying() {
    return this._isPlaying;
  }

  get isMiniPlayerVisible() {
    return this.miniPlayerVisible;
  }

  // ─── Permissions ──────────────────────────────────────────
  public async initialize() {
    await this.configureAudioMode();
  }

  private async configureAudioMode() {
    if (this.audioModeConfigured) return;
    try {
      const expoAudio = require('expo-audio');
      if (expoAudio.setAudioModeAsync) {
        await expoAudio.setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: Platform.OS !== 'web',
          interruptionMode: 'doNotMix',
        });
        this.audioModeConfigured = true;
      }
    } catch (e) {
      console.warn('Audio init error (expected in web):', e);
    }
  }

  private requestNotificationPermission() {
    if (Platform.OS !== 'android' || this.notificationPermissionRequested) return;
    this.notificationPermissionRequested = true;

    try {
      const expoAudio = require('expo-audio');
      // Android requires this permission to show playback controls in the notification shade.
      expoAudio.requestNotificationPermissionsAsync?.().catch(() => undefined);
    } catch {
      // Native audio is unavailable on web and unsupported environments.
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
    const requestId = ++this.playbackRequestId;
    this.miniPlayerVisible = true;
    this.currentTrack = track;
    this.currentTrackId = track.id;
    this.elapsedSeconds = 0;
    this._isPlaying = true;

    // Instant UI update
    this.startTick();
    this.emit();

    // Start the native player asynchronously, so the UI responds immediately.
    void this.createNativePlayer(track, requestId);
  }

  private async createNativePlayer(track: Track, requestId: number) {
    const audioUrl = track.audioUrl || SAMPLE_AUDIO_URLS[track.id] || SAMPLE_AUDIO_URLS['default'];
    try {
      await this.configureAudioMode();
      if (requestId !== this.playbackRequestId) return;
      this.requestNotificationPermission();

      const expoAudio = require('expo-audio');

      // Dispose old player
      if (this.player) {
        try { this.player.clearLockScreenControls?.(); } catch { }
        try { this.player.pause?.(); } catch { }
        try { this.player.remove?.(); } catch { }
        try { this.player.release?.(); } catch { }
        this.player = null;
      }

      const player = expoAudio.createAudioPlayer({ uri: audioUrl });
      this.player = player;
      this.audioReady = true;

      // This also supplies Android's foreground media service for sustained background playback.
      if (typeof player.setActiveForLockScreen === 'function') {
        try {
          player.setActiveForLockScreen(true, {
            title: track.title,
            artist: track.artistDisplay,
            albumTitle: track.albumTitle,
            artworkUrl: track.coverArt.startsWith('http') ? track.coverArt : undefined,
          }, {
            showSeekForward: true,
            showSeekBackward: true,
            seekForwardIntervalSeconds: 15,
            seekBackwardIntervalSeconds: 15,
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
        if (!playing) this.stopTick();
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
    this.playbackRequestId += 1;
    this._isPlaying = false;
    this.miniPlayerVisible = false;
    this.stopTick();
    this.emit();
    if (this.player && this.audioReady) {
      try { this.player.clearLockScreenControls?.(); } catch { }
      try { this.player.pause?.(); } catch { }
    }
  }
}

export const nativeAudio = new NativeAudioEngine();
