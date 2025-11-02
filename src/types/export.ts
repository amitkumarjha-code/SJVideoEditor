export type ExportResolution = '480p' | '720p' | '1080p' | '4K';
export type ExportFormat = 'mp4' | 'webm' | 'mov';
export type ExportQuality = 'low' | 'medium' | 'high';
export type ExportCodec = 'h264' | 'h265' | 'vp9';

export interface ExportSettings {
    resolution: ExportResolution;
    fps: 24 | 30 | 60;
    format: ExportFormat;
    quality: ExportQuality;
    codec: ExportCodec;
}

export interface Caption {
    id: string;
    text: string;
    startTime: number;
    endTime: number;
}

export interface ExportProgress {
    progress: number;
    currentTime: number;
    estimatedTimeRemaining?: number;
    status: 'idle' | 'processing' | 'completed' | 'error';
    error?: string;
}
