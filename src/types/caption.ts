export interface CaptionWord {
    word: string;
    start: number; // Start time in seconds
    end: number; // End time in seconds
    confidence?: number;
}

export interface CaptionSegment {
    id: string;
    text: string;
    start: number; // Start time in seconds
    end: number; // End time in seconds
    words?: CaptionWord[];
    speaker?: string;
}

export interface CaptionStyle {
    fontFamily: string;
    fontSize: number;
    fontWeight: string;
    color: string;
    backgroundColor?: string;
    outline?: {
        color: string;
        width: number;
    };
    position: {
        vertical: 'top' | 'center' | 'bottom';
        horizontal: 'left' | 'center' | 'right';
        offsetX?: number; // Percentage offset
        offsetY?: number; // Percentage offset
    };
    maxWidth?: number; // Percentage of video width
    padding?: number;
    borderRadius?: number;
    shadow?: boolean;
}

export interface CaptionTrack {
    id: string;
    name: string;
    language: string;
    segments: CaptionSegment[];
    style: CaptionStyle;
    enabled: boolean;
    createdAt: number;
    source: 'whisper' | 'manual' | 'imported';
}

export interface WhisperTranscriptionOptions {
    language?: string; // Auto-detect if not specified
    model?: 'whisper-1';
    prompt?: string; // Optional context prompt
    temperature?: number; // 0-1, controls randomness
    responseFormat?: 'json' | 'text' | 'srt' | 'verbose_json' | 'vtt';
}

export interface WhisperResponse {
    text: string;
    segments?: Array<{
        id: number;
        seek: number;
        start: number;
        end: number;
        text: string;
        tokens: number[];
        temperature: number;
        avg_logprob: number;
        compression_ratio: number;
        no_speech_prob: number;
        words?: Array<{
            word: string;
            start: number;
            end: number;
        }>;
    }>;
    language?: string;
}

export const DEFAULT_CAPTION_STYLE: CaptionStyle = {
    fontFamily: 'Arial',
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    backgroundColor: '#000000',
    outline: {
        color: '#000000',
        width: 2
    },
    position: {
        vertical: 'bottom',
        horizontal: 'center',
        offsetX: 0,
        offsetY: 10
    },
    maxWidth: 80,
    padding: 8,
    borderRadius: 4,
    shadow: true
};
