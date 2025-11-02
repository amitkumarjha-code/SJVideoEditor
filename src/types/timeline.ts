import { TimelineMarker } from './marker';
import { CaptionTrack } from './caption';

export interface TextStyle {
    fontFamily: string;
    fontSize: number;
    fontWeight: string;
    color: string;
    backgroundColor?: string;
    stroke?: string;
    strokeWidth?: number;
    shadow?: string;
    opacity: number;
    rotation: number;
    textAlign: 'left' | 'center' | 'right';
}

export interface TextAnimation {
    type: 'fade' | 'slide' | 'bounce' | 'typewriter' | 'none';
    duration: number;
    direction?: 'up' | 'down' | 'left' | 'right';
}

export interface TextOverlay {
    id: string;
    text: string;
    startTime: number;
    duration: number;
    position: { x: number; y: number };
    style: TextStyle;
    animation?: TextAnimation;
}

export interface FilterEffect {
    id: string;
    type: 'brightness' | 'contrast' | 'saturation' | 'blur' | 'grayscale' | 'sepia' | 'hue-rotate' | 'invert';
    intensity: number;
    enabled: boolean;
}

export interface TransitionEffect {
    type: 'transition';
    name: 'fade' | 'crossfade' | 'wipe' | 'dissolve' | 'slide' | 'zoom';
    duration: number;
    direction?: 'up' | 'down' | 'left' | 'right';
}

export type Effect = FilterEffect | TransitionEffect;

export interface PIPOverlay {
    id: string;
    mediaId: string;
    startTime: number;
    duration: number;
    position: { x: number; y: number };
    size: { width: number; height: number };
    border?: {
        width: number;
        color: string;
        radius: number;
    };
    shadow?: boolean;
}

export interface AudioTrack {
    id: string;
    type: 'music' | 'sfx' | 'voiceover';
    url: string;
    blob?: Blob;
    startTime: number;
    duration: number;
    volume: number;
    fadeIn?: number;
    fadeOut?: number;
    muted: boolean;
}

export type TrackType = 'video' | 'audio' | 'text';

export interface TimelineClip {
    id: string;
    mediaId: string;
    trackId: string;
    trackType: TrackType;
    startTime: number;
    duration: number;
    trimStart: number;
    trimEnd: number;
    audioEnabled: boolean;
    volume: number;
    fadeIn?: number;
    fadeOut?: number;
    effects: Effect[];
    textOverlays: TextOverlay[];
    pipOverlays: PIPOverlay[];
    transition?: {
        type: 'fade' | 'crossfade' | 'wipe' | 'dissolve' | 'slide' | 'zoom';
        duration: number;
        direction?: 'left' | 'right' | 'up' | 'down';
    };
}

export interface TimelineTrack {
    id: string;
    type: TrackType;
    name: string;
    clips: TimelineClip[];
    muted: boolean;
    locked: boolean;
    height: number;
}

export interface Timeline {
    tracks: TimelineTrack[];
    duration: number;
    currentTime: number;
    zoom: number;
    markers: TimelineMarker[];
    captions: CaptionTrack[];
}

