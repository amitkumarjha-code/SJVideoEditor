export interface MediaMetadata {
    width: number;
    height: number;
    fps: number;
    hasAudio: boolean;
    codec?: string;
}

export interface WaveformData {
    peaks: number[];
    duration: number;
    sampleRate: number;
}

export type MediaType = 'video' | 'audio' | 'image' | 'gif';

export interface MediaItem {
    id: string;
    name: string;
    type: MediaType;
    url: string;
    blob: Blob;
    duration: number;
    thumbnail: string;
    metadata: MediaMetadata;
    waveform?: WaveformData; // Audio waveform data
    createdAt: number;
}
