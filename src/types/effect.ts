export type EffectType =
    | 'brightness'
    | 'contrast'
    | 'saturation'
    | 'blur'
    | 'grayscale'
    | 'sepia'
    | 'hue-rotate'
    | 'invert';

export interface Effect {
    id: string;
    type: EffectType;
    intensity: number; // 0-100 or specific range depending on effect
    enabled: boolean;
}

export interface EffectPreset {
    type: EffectType;
    name: string;
    description: string;
    defaultIntensity: number;
    min: number;
    max: number;
    unit: string;
}

export const EFFECT_PRESETS: Record<EffectType, EffectPreset> = {
    brightness: {
        type: 'brightness',
        name: 'Brightness',
        description: 'Adjust the brightness of the video',
        defaultIntensity: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    contrast: {
        type: 'contrast',
        name: 'Contrast',
        description: 'Adjust the contrast of the video',
        defaultIntensity: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    saturation: {
        type: 'saturation',
        name: 'Saturation',
        description: 'Adjust color saturation',
        defaultIntensity: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    blur: {
        type: 'blur',
        name: 'Blur',
        description: 'Apply blur effect',
        defaultIntensity: 0,
        min: 0,
        max: 20,
        unit: 'px'
    },
    grayscale: {
        type: 'grayscale',
        name: 'Grayscale',
        description: 'Convert to black and white',
        defaultIntensity: 0,
        min: 0,
        max: 100,
        unit: '%'
    },
    sepia: {
        type: 'sepia',
        name: 'Sepia',
        description: 'Apply vintage sepia tone',
        defaultIntensity: 0,
        min: 0,
        max: 100,
        unit: '%'
    },
    'hue-rotate': {
        type: 'hue-rotate',
        name: 'Hue Rotate',
        description: 'Rotate colors',
        defaultIntensity: 0,
        min: 0,
        max: 360,
        unit: 'deg'
    },
    invert: {
        type: 'invert',
        name: 'Invert',
        description: 'Invert colors',
        defaultIntensity: 0,
        min: 0,
        max: 100,
        unit: '%'
    }
};

export type TransitionType =
    | 'fade'
    | 'crossfade'
    | 'wipe-left'
    | 'wipe-right'
    | 'slide-left'
    | 'slide-right'
    | 'dissolve';

export interface Transition {
    id: string;
    type: TransitionType;
    duration: number; // in seconds
    clipId: string; // The clip this transition leads into
}

export const TRANSITION_PRESETS: Record<TransitionType, { name: string; description: string }> = {
    fade: {
        name: 'Fade',
        description: 'Fade from black'
    },
    crossfade: {
        name: 'Crossfade',
        description: 'Smooth blend between clips'
    },
    'wipe-left': {
        name: 'Wipe Left',
        description: 'Wipe transition from right to left'
    },
    'wipe-right': {
        name: 'Wipe Right',
        description: 'Wipe transition from left to right'
    },
    'slide-left': {
        name: 'Slide Left',
        description: 'Slide in from right'
    },
    'slide-right': {
        name: 'Slide Right',
        description: 'Slide in from left'
    },
    dissolve: {
        name: 'Dissolve',
        description: 'Gradual dissolve effect'
    }
};
