export interface BackgroundRemovalSettings {
    method: 'mediapipe' | 'chroma-key';
    threshold?: number; // For chroma-key: color similarity threshold (0-1)
    smoothing?: number; // Edge smoothing amount (0-1)
    keyColor?: string; // For chroma-key: color to remove (default: #00FF00)
    feather?: number; // Edge feathering in pixels
}

export interface BackgroundReplacement {
    id: string;
    clipId: string;
    type: 'color' | 'image' | 'video' | 'blur' | 'none';
    enabled: boolean;

    // Color replacement
    color?: string;

    // Image replacement
    imageUrl?: string;
    imageBlob?: Blob;
    imageScale?: number; // Scale factor (1 = 100%)
    imagePosition?: { x: number; y: number }; // Position offset

    // Video replacement
    videoUrl?: string;
    videoBlob?: Blob;
    videoStartTime?: number;

    // Blur replacement
    blurAmount?: number; // Blur radius

    // Removal settings
    settings: BackgroundRemovalSettings;

    // Preview
    previewUrl?: string;

    createdAt: number;
    updatedAt: number;
}

export interface MediaPipeConfig {
    modelAssetPath: string;
    delegate: 'GPU' | 'CPU';
    runningMode: 'IMAGE' | 'VIDEO';
}

export interface SegmentationResult {
    mask: ImageData;
    width: number;
    height: number;
    confidence: number;
}

export interface ChromaKeyParams {
    keyColor: { r: number; g: number; b: number };
    threshold: number;
    smoothing: number;
    feather: number;
}

export const DEFAULT_BACKGROUND_REMOVAL: BackgroundRemovalSettings = {
    method: 'chroma-key',
    threshold: 0.4,
    smoothing: 0.1,
    keyColor: '#00FF00', // Green screen
    feather: 2
};

export const CHROMA_KEY_PRESETS = [
    { name: 'Green Screen', color: '#00FF00', threshold: 0.4 },
    { name: 'Blue Screen', color: '#0000FF', threshold: 0.4 },
    { name: 'White Background', color: '#FFFFFF', threshold: 0.3 },
    { name: 'Black Background', color: '#000000', threshold: 0.3 }
];
