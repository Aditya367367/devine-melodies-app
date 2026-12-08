import { Platform } from 'react-native';
import type { Track } from '../types/music';

// Keep false in Expo Go. Set true only for a custom native build that
// includes the expo-audio background playback config plugin.
const ENABLE_BACKGROUND_PLAYBACK = true;
const PLAYBACK_UPDATE_INTERVAL = 150;

const SAMPLE_AUDIO_URLS: Record<string, string> = {
  'trk-01': 'https://actions.google.com/sounds/v1/ambiences/humming_meditation.ogg',
  'trk-02': 'https://actions.google.com/sounds/v1/ambiences/tibetan_singing_bowl.ogg',
  'trk-03': 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
  'trk-04': 'https://actions.google.com/sounds/v1/ambiences/desert_wind.ogg',
  default: 'https://actions.google.com/sounds/v1/ambiences/humming_meditation.ogg',
};

type PlaybackStatus = {
  isPlaying: boolean;
  positionMillis: number;
  durationMillis: number;
  progressPercent: number;
  currentTrackId?: string;
};

type PlaybackListener = (status: PlaybackStatus) => void;
type AudioSubscription = { remove: () => void };
type TrackEndedHandler = () => void;

class NativeAudioEngine {
  private player: any = null;
  private playerSubscription: AudioSubscription | null = null;
  private currentTrack: Track | null = null;
  private listeners = new Set<PlaybackListener>();

  private _isPlaying = false;
  private audioReady = false;
  private miniPlayerVisible = false;
  private audioModeConfigured = false;
  private notificationPermissionRequested = false;

  private playbackRequestId = 0;
  private elapsedSeconds = 0;
  private durationSeconds = 0;
  private repeatCurrentTrack = false;
  private hasFinished = false;
  private finishEventLatched = false;
  private onTrackEnded: TrackEndedHandler | null = null;

  get isPlaying(): boolean {
    return this._isPlaying;
  }

  get isMiniPlayerVisible(): boolean {
    return this.miniPlayerVisible;
  }

  public async initialize(): Promise<void> {
    await this.configureAudioMode();
  }

  private async configureAudioMode(): Promise<void> {
    if (this.audioModeConfigured) return;

    try {
      const expoAudio = require('expo-audio');
      await expoAudio.setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: ENABLE_BACKGROUND_PLAYBACK && Platform.OS !== 'web',
        interruptionMode: 'doNotMix',
      });
      this.audioModeConfigured = true;
    } catch (error) {
      console.warn('Audio mode configuration failed:', error);
    }
  }

  /** Repeat One. We implement the restart on didJustFinish instead of
   * relying only on the native loop flag, so the same behavior is explicit. */
  public setRepeatCurrentTrack(enabled: boolean): void {
    this.repeatCurrentTrack = enabled;
    if (this.player) {
      try {
        this.player.loop = false;
      } catch (error) {
        console.warn('Could not set native loop flag:', error);
      }
    }
  }

  public setOnTrackEnded(handler: TrackEndedHandler | null): void {
    this.onTrackEnded = handler;
  }

  private async requestNotificationPermission(): Promise<void> {
    if (
      Platform.OS !== 'android' ||
      !ENABLE_BACKGROUND_PLAYBACK ||
      this.notificationPermissionRequested
    ) return;

    this.notificationPermissionRequested = true;
    try {
      const expoAudio = require('expo-audio');
      if (typeof expoAudio.requestNotificationPermissionsAsync === 'function') {
        const permission = await expoAudio.requestNotificationPermissionsAsync();
        if (!permission?.granted) {
          console.warn('Notification permission was not granted.');
        }
      }
    } catch (error) {
      console.warn('Notification permission request failed:', error);
    }
  }

  public subscribe(listener: PlaybackListener): () => void {
    this.listeners.add(listener);
    listener(this.buildStatus());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private getDurationSeconds(): number {
    const nativeDuration = Number(this.player?.duration);
    if (Number.isFinite(nativeDuration) && nativeDuration > 0) {
      return nativeDuration;
    }

    const trackDuration = Number(this.currentTrack?.durationSec);
    if (Number.isFinite(trackDuration) && trackDuration > 0) {
      return trackDuration;
    }

    return this.durationSeconds > 0 ? this.durationSeconds : 0;
  }

  private buildStatus(): PlaybackStatus {
    const duration = this.getDurationSeconds();
    const position = Math.max(0, this.elapsedSeconds);
    return {
      isPlaying: this._isPlaying,
      positionMillis: position * 1000,
      durationMillis: duration * 1000,
      progressPercent: duration > 0
        ? Math.min(100, Math.max(0, (position / duration) * 100))
        : 0,
      currentTrackId: this.currentTrack?.id,
    };
  }

  private emit(): void {
    const status = this.buildStatus();
    this.listeners.forEach((listener) => {
      try {
        listener(status);
      } catch (error) {
        console.warn('Playback listener error:', error);
      }
    });
  }

  private disposeCurrentPlayer(): void {
    try {
      this.playerSubscription?.remove();
    } catch { }
    this.playerSubscription = null;

    const oldPlayer = this.player;
    this.player = null;
    this.audioReady = false;
    this.finishEventLatched = false;

    if (!oldPlayer) return;

    try {
      if (ENABLE_BACKGROUND_PLAYBACK && Platform.OS !== 'web') {
        oldPlayer.clearLockScreenControls?.();
      }
    } catch { }

    try {
      oldPlayer.pause?.();
    } catch { }

    try {
      if (typeof oldPlayer.remove === 'function') oldPlayer.remove();
      else oldPlayer.release?.();
    } catch (error) {
      console.warn('Player cleanup failed:', error);
    }
  }

  public playTrack(track: Track): void {
    const requestId = ++this.playbackRequestId;
    this.disposeCurrentPlayer();

    this.currentTrack = track;
    this.elapsedSeconds = 0;
    this.durationSeconds = Math.max(0, Number(track.durationSec) || 0);
    this._isPlaying = true;
    this.miniPlayerVisible = true;
    this.hasFinished = false;
    this.finishEventLatched = false;
    this.emit();

    void this.createNativePlayer(track, requestId);
  }

  private async createNativePlayer(track: Track, requestId: number): Promise<void> {
    const audioUrl = track.audioUrl || SAMPLE_AUDIO_URLS[track.id] || SAMPLE_AUDIO_URLS.default;

    try {
      await this.configureAudioMode();
      if (requestId !== this.playbackRequestId) return;

      await this.requestNotificationPermission();
      if (requestId !== this.playbackRequestId) return;

      const expoAudio = require('expo-audio');
      const player = expoAudio.createAudioPlayer(
        { uri: audioUrl },
        { updateInterval: PLAYBACK_UPDATE_INTERVAL }
      );

      if (requestId !== this.playbackRequestId) {
        player.remove?.();
        return;
      }

      this.player = player;
      this.audioReady = true;
      // End-of-track handling is done below so repeat/next behavior is consistent.
      player.loop = false;

      if (
        ENABLE_BACKGROUND_PLAYBACK &&
        Platform.OS !== 'web' &&
        typeof player.setActiveForLockScreen === 'function'
      ) {
        try {
          player.setActiveForLockScreen(true, {
            title: track.title,
            artist: track.artistDisplay,
            albumTitle: track.albumTitle,
            artworkUrl: typeof track.coverArt === 'string' && track.coverArt.startsWith('http')
              ? track.coverArt
              : undefined,
          });
        } catch (error) {
          console.warn('Lock-screen activation failed:', error);
        }
      }

      this.playerSubscription = player.addListener(
        'playbackStatusUpdate',
        (status: any) => {
          if (
            requestId !== this.playbackRequestId ||
            this.player !== player ||
            !status
          ) return;

          if (status.error) {
            console.warn('Audio playback error:', status.error);
            this._isPlaying = false;
            this.audioReady = false;
            this.emit();
            return;
          }

          if (typeof status.duration === 'number' && status.duration > 0) {
            this.durationSeconds = status.duration;
          }

          if (typeof status.currentTime === 'number' && Number.isFinite(status.currentTime)) {
            this.elapsedSeconds = status.currentTime;
          }

          if (status.didJustFinish === true) {
            if (!this.finishEventLatched) {
              this.finishEventLatched = true;
              void this.handleTrackFinished(player, requestId);
            }
            return;
          }

          // The finish event is a one-shot event. Re-arm after Expo reports
          // a normal status update, allowing Repeat One to work repeatedly.
          this.finishEventLatched = false;

          if (typeof status.playing === 'boolean') {
            this._isPlaying = status.playing;
          }

          this.emit();
        }
      );

      if (this._isPlaying) player.play();
      else player.pause();
    } catch (error) {
      if (requestId !== this.playbackRequestId) return;
      console.warn('Native player creation failed:', error);
      this.audioReady = false;
      this._isPlaying = false;
      this.emit();
    }
  }

  private async handleTrackFinished(player: any, requestId: number): Promise<void> {
    if (requestId !== this.playbackRequestId || this.player !== player) return;

    if (this.repeatCurrentTrack) {
      this.hasFinished = false;
      this.elapsedSeconds = 0;
      this._isPlaying = true;
      this.emit();

      try {
        await player.seekTo(0);
        if (requestId !== this.playbackRequestId || this.player !== player) return;
        // Re-arm the one-shot completion event after the seek has reached 0.
        this.finishEventLatched = false;
        player.play();
      } catch (error) {
        console.warn('Repeat playback restart failed:', error);
        this._isPlaying = false;
        this.emit();
      }
      return;
    }

    this.hasFinished = true;
    this._isPlaying = false;
    this.elapsedSeconds = this.getDurationSeconds();
    this.emit();

    // Advance to the next track. App.tsx chooses sequential or shuffle order.
    const handler = this.onTrackEnded;
    if (handler) {
      try {
        handler();
      } catch (error) {
        console.warn('Next-track handler failed:', error);
      }
    }
  }

  private async restartCurrentPlayerAtZero(): Promise<void> {
    const player = this.player;
    const requestId = this.playbackRequestId;

    // If the previous native player was released or failed, recreate it.
    if (!player || !this.audioReady) {
      if (!this.currentTrack) return;
      const newRequestId = ++this.playbackRequestId;
      this.elapsedSeconds = 0;
      this.hasFinished = false;
      this.finishEventLatched = false;
      this._isPlaying = true;
      this.emit();
      void this.createNativePlayer(this.currentTrack, newRequestId);
      return;
    }

    try {
      await player.seekTo(0);
      if (requestId !== this.playbackRequestId || this.player !== player) return;

      this.elapsedSeconds = 0;
      this.hasFinished = false;
      this.finishEventLatched = false;
      this._isPlaying = true;
      player.play();
      this.emit();
    } catch (error) {
      console.warn('Could not restart finished track:', error);
      this._isPlaying = false;
      this.emit();
    }
  }

  public togglePlayPause(): void {
    if (!this.currentTrack) return;

    // If playback has ended, Play means replay from the beginning.
    if (this.hasFinished || this.elapsedSeconds >= this.getDurationSeconds() - 0.2) {
      void this.restartCurrentPlayerAtZero();
      return;
    }

    if (!this.player || !this.audioReady) {
      // Retry player creation if an earlier native load failed.
      const requestId = ++this.playbackRequestId;
      this._isPlaying = true;
      this.hasFinished = false;
      this.emit();
      void this.createNativePlayer(this.currentTrack, requestId);
      return;
    }

    this._isPlaying = !this._isPlaying;
    try {
      if (this._isPlaying) this.player.play();
      else this.player.pause();
    } catch (error) {
      console.warn('Play/pause failed:', error);
    }
    this.emit();
  }

  public seekTo(percent: number): void {
    if (!this.currentTrack || !this.player || !this.audioReady) return;

    const duration = this.getDurationSeconds();
    if (duration <= 0) return;

    const safePercent = Math.max(0, Math.min(100, percent));
    const targetSeconds = (safePercent / 100) * duration;

    this.elapsedSeconds = targetSeconds;
    this.hasFinished = false;
    this.finishEventLatched = false;
    this.emit();

    try {
      const seekResult = this.player.seekTo(targetSeconds);
      if (seekResult && typeof seekResult.catch === 'function') {
        void seekResult.catch((error: unknown) => {
          console.warn('Audio seek failed:', error);
        });
      }
    } catch (error) {
      console.warn('Audio seek failed:', error);
    }
  }

  public closeMiniPlayer(): void {
    this.playbackRequestId++;
    this._isPlaying = false;
    this.miniPlayerVisible = false;
    this.emit();

    if (this.player && this.audioReady) {
      try { this.player.pause(); } catch { }
      try {
        if (ENABLE_BACKGROUND_PLAYBACK) this.player.clearLockScreenControls?.();
      } catch { }
    }
  }
}

export const nativeAudio = new NativeAudioEngine();
