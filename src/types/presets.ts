import { FilterEffect, TransitionEffect } from './timeline';
import { TextStyle } from './timeline';

// Effect Presets
export interface EffectPreset {
    id: string;
    name: string;
    description: string;
    category: 'cinematic' | 'vintage' | 'artistic' | 'mood' | 'color';
    thumbnail?: string;
    effects: Omit<FilterEffect, 'id'>[];
}

export const EFFECT_PRESETS: EffectPreset[] = [
    // Cinematic Presets
    {
        id: 'cinematic-warm',
        name: 'Cinematic Warm',
        description: 'Warm, film-like look with enhanced contrast',
        category: 'cinematic',
        effects: [
            { type: 'brightness', intensity: 105, enabled: true },
            { type: 'contrast', intensity: 115, enabled: true },
            { type: 'saturation', intensity: 110, enabled: true },
            { type: 'hue-rotate', intensity: 10, enabled: true }
        ]
    },
    {
        id: 'cinematic-cool',
        name: 'Cinematic Cool',
        description: 'Cool, blue-toned cinematic look',
        category: 'cinematic',
        effects: [
            { type: 'brightness', intensity: 95, enabled: true },
            { type: 'contrast', intensity: 120, enabled: true },
            { type: 'saturation', intensity: 90, enabled: true },
            { type: 'hue-rotate', intensity: 200, enabled: true }
        ]
    },
    {
        id: 'cinematic-noir',
        name: 'Film Noir',
        description: 'High contrast black and white',
        category: 'cinematic',
        effects: [
            { type: 'grayscale', intensity: 100, enabled: true },
            { type: 'contrast', intensity: 140, enabled: true },
            { type: 'brightness', intensity: 90, enabled: true }
        ]
    },

    // Vintage Presets
    {
        id: 'vintage-70s',
        name: 'Vintage 70s',
        description: 'Warm, faded 70s aesthetic',
        category: 'vintage',
        effects: [
            { type: 'sepia', intensity: 40, enabled: true },
            { type: 'contrast', intensity: 85, enabled: true },
            { type: 'brightness', intensity: 110, enabled: true },
            { type: 'saturation', intensity: 120, enabled: true }
        ]
    },
    {
        id: 'vintage-80s',
        name: 'Retro 80s',
        description: 'Vibrant, saturated 80s style',
        category: 'vintage',
        effects: [
            { type: 'saturation', intensity: 150, enabled: true },
            { type: 'contrast', intensity: 110, enabled: true },
            { type: 'hue-rotate', intensity: 15, enabled: true }
        ]
    },
    {
        id: 'vintage-old-film',
        name: 'Old Film',
        description: 'Faded, aged film look',
        category: 'vintage',
        effects: [
            { type: 'sepia', intensity: 80, enabled: true },
            { type: 'contrast', intensity: 70, enabled: true },
            { type: 'brightness', intensity: 115, enabled: true },
            { type: 'blur', intensity: 1, enabled: true }
        ]
    },

    // Artistic Presets
    {
        id: 'artistic-dream',
        name: 'Dreamy Soft',
        description: 'Soft, ethereal blur effect',
        category: 'artistic',
        effects: [
            { type: 'blur', intensity: 3, enabled: true },
            { type: 'brightness', intensity: 110, enabled: true },
            { type: 'saturation', intensity: 85, enabled: true }
        ]
    },
    {
        id: 'artistic-vivid',
        name: 'Vivid Pop',
        description: 'Bright, punchy colors',
        category: 'artistic',
        effects: [
            { type: 'saturation', intensity: 160, enabled: true },
            { type: 'contrast', intensity: 125, enabled: true },
            { type: 'brightness', intensity: 105, enabled: true }
        ]
    },
    {
        id: 'artistic-psychedelic',
        name: 'Psychedelic',
        description: 'Wild color rotation',
        category: 'artistic',
        effects: [
            { type: 'hue-rotate', intensity: 180, enabled: true },
            { type: 'saturation', intensity: 180, enabled: true },
            { type: 'contrast', intensity: 120, enabled: true }
        ]
    },

    // Mood Presets
    {
        id: 'mood-dark-moody',
        name: 'Dark & Moody',
        description: 'Low key, dramatic lighting',
        category: 'mood',
        effects: [
            { type: 'brightness', intensity: 70, enabled: true },
            { type: 'contrast', intensity: 135, enabled: true },
            { type: 'saturation', intensity: 80, enabled: true }
        ]
    },
    {
        id: 'mood-bright-airy',
        name: 'Bright & Airy',
        description: 'Light, high-key look',
        category: 'mood',
        effects: [
            { type: 'brightness', intensity: 120, enabled: true },
            { type: 'contrast', intensity: 90, enabled: true },
            { type: 'saturation', intensity: 95, enabled: true }
        ]
    },
    {
        id: 'mood-melancholic',
        name: 'Melancholic Blue',
        description: 'Desaturated, blue-tinted mood',
        category: 'mood',
        effects: [
            { type: 'saturation', intensity: 60, enabled: true },
            { type: 'hue-rotate', intensity: 200, enabled: true },
            { type: 'brightness', intensity: 95, enabled: true },
            { type: 'contrast', intensity: 105, enabled: true }
        ]
    },

    // Color Grading Presets
    {
        id: 'color-teal-orange',
        name: 'Teal & Orange',
        description: 'Hollywood blockbuster look',
        category: 'color',
        effects: [
            { type: 'hue-rotate', intensity: 15, enabled: true },
            { type: 'saturation', intensity: 125, enabled: true },
            { type: 'contrast', intensity: 115, enabled: true }
        ]
    },
    {
        id: 'color-monochrome',
        name: 'Monochrome',
        description: 'Pure black and white',
        category: 'color',
        effects: [
            { type: 'grayscale', intensity: 100, enabled: true },
            { type: 'contrast', intensity: 110, enabled: true }
        ]
    },
    {
        id: 'color-inverted',
        name: 'Inverted Colors',
        description: 'Negative film effect',
        category: 'color',
        effects: [
            { type: 'invert', intensity: 100, enabled: true }
        ]
    }
];

// Text Style Presets
export interface TextStylePreset {
    id: string;
    name: string;
    description: string;
    category: 'modern' | 'classic' | 'creative' | 'social' | 'professional';
    style: Partial<TextStyle>;
}

export const TEXT_STYLE_PRESETS: TextStylePreset[] = [
    // Modern Presets
    {
        id: 'modern-bold',
        name: 'Modern Bold',
        description: 'Clean, bold sans-serif',
        category: 'modern',
        style: {
            fontFamily: 'Inter, Arial, sans-serif',
            fontSize: 48,
            fontWeight: 'bold',
            color: '#ffffff',
            stroke: '#000000',
            strokeWidth: 2,
            shadow: '2px 2px 4px rgba(0,0,0,0.5)',
            textAlign: 'center'
        }
    },
    {
        id: 'modern-minimal',
        name: 'Minimal Clean',
        description: 'Simple, minimal style',
        category: 'modern',
        style: {
            fontFamily: 'Helvetica, Arial, sans-serif',
            fontSize: 36,
            fontWeight: 'normal',
            color: '#ffffff',
            textAlign: 'center',
            opacity: 1
        }
    },
    {
        id: 'modern-gradient',
        name: 'Gradient Text',
        description: 'Text with gradient background',
        category: 'modern',
        style: {
            fontFamily: 'Poppins, sans-serif',
            fontSize: 52,
            fontWeight: 'bold',
            color: '#ffffff',
            backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            textAlign: 'center'
        }
    },

    // Classic Presets
    {
        id: 'classic-serif',
        name: 'Classic Serif',
        description: 'Traditional serif font',
        category: 'classic',
        style: {
            fontFamily: 'Georgia, serif',
            fontSize: 42,
            fontWeight: 'normal',
            color: '#f5f5f5',
            shadow: '1px 1px 3px rgba(0,0,0,0.7)',
            textAlign: 'center'
        }
    },
    {
        id: 'classic-elegant',
        name: 'Elegant Script',
        description: 'Cursive, elegant style',
        category: 'classic',
        style: {
            fontFamily: 'Brush Script MT, cursive',
            fontSize: 56,
            fontWeight: 'normal',
            color: '#ffd700',
            shadow: '3px 3px 6px rgba(0,0,0,0.8)',
            textAlign: 'center'
        }
    },
    {
        id: 'classic-typewriter',
        name: 'Typewriter',
        description: 'Monospace retro style',
        category: 'classic',
        style: {
            fontFamily: 'Courier New, monospace',
            fontSize: 32,
            fontWeight: 'normal',
            color: '#00ff00',
            backgroundColor: '#000000',
            textAlign: 'left'
        }
    },

    // Creative Presets
    {
        id: 'creative-neon',
        name: 'Neon Glow',
        description: 'Glowing neon effect',
        category: 'creative',
        style: {
            fontFamily: 'Impact, sans-serif',
            fontSize: 60,
            fontWeight: 'bold',
            color: '#ff00ff',
            shadow: '0 0 10px #ff00ff, 0 0 20px #ff00ff, 0 0 30px #ff00ff',
            textAlign: 'center'
        }
    },
    {
        id: 'creative-comic',
        name: 'Comic Book',
        description: 'Bold comic style',
        category: 'creative',
        style: {
            fontFamily: 'Comic Sans MS, cursive',
            fontSize: 54,
            fontWeight: 'bold',
            color: '#ffff00',
            stroke: '#000000',
            strokeWidth: 4,
            shadow: '4px 4px 0px #000000',
            textAlign: 'center'
        }
    },
    {
        id: 'creative-glitch',
        name: 'Glitch Effect',
        description: 'Digital glitch style',
        category: 'creative',
        style: {
            fontFamily: 'Courier New, monospace',
            fontSize: 48,
            fontWeight: 'bold',
            color: '#00ffff',
            shadow: '2px 0 #ff00ff, -2px 0 #00ff00',
            textAlign: 'center'
        }
    },

    // Social Media Presets
    {
        id: 'social-youtube',
        name: 'YouTube Title',
        description: 'Bold, attention-grabbing',
        category: 'social',
        style: {
            fontFamily: 'Roboto, sans-serif',
            fontSize: 64,
            fontWeight: 'bold',
            color: '#ff0000',
            stroke: '#ffffff',
            strokeWidth: 3,
            shadow: '3px 3px 6px rgba(0,0,0,0.9)',
            textAlign: 'center'
        }
    },
    {
        id: 'social-instagram',
        name: 'Instagram Story',
        description: 'Modern, clean social style',
        category: 'social',
        style: {
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 44,
            fontWeight: 'bold',
            color: '#ffffff',
            backgroundColor: 'rgba(0,0,0,0.6)',
            textAlign: 'center'
        }
    },
    {
        id: 'social-tiktok',
        name: 'TikTok Style',
        description: 'Trendy, vibrant look',
        category: 'social',
        style: {
            fontFamily: 'Arial Black, sans-serif',
            fontSize: 52,
            fontWeight: 'bold',
            color: '#ffffff',
            stroke: '#000000',
            strokeWidth: 2,
            shadow: '0 0 8px #00f2ea',
            textAlign: 'center'
        }
    },

    // Professional Presets
    {
        id: 'professional-corporate',
        name: 'Corporate',
        description: 'Professional, business style',
        category: 'professional',
        style: {
            fontFamily: 'Arial, sans-serif',
            fontSize: 38,
            fontWeight: 'normal',
            color: '#2c3e50',
            backgroundColor: '#ffffff',
            textAlign: 'left'
        }
    },
    {
        id: 'professional-news',
        name: 'News Lower Third',
        description: 'News broadcast style',
        category: 'professional',
        style: {
            fontFamily: 'Roboto, sans-serif',
            fontSize: 32,
            fontWeight: 'bold',
            color: '#ffffff',
            backgroundColor: '#c41e3a',
            textAlign: 'left'
        }
    },
    {
        id: 'professional-subtitle',
        name: 'Subtitle',
        description: 'Clean subtitle style',
        category: 'professional',
        style: {
            fontFamily: 'Arial, sans-serif',
            fontSize: 28,
            fontWeight: 'normal',
            color: '#ffffff',
            backgroundColor: 'rgba(0,0,0,0.8)',
            textAlign: 'center'
        }
    }
];

// Transition Presets (combinations of transitions with durations)
export interface TransitionPreset {
    id: string;
    name: string;
    description: string;
    category: 'smooth' | 'dynamic' | 'creative';
    transition: Omit<TransitionEffect, 'type'> & { type: 'transition' };
}

export const TRANSITION_PRESETS: TransitionPreset[] = [
    {
        id: 'smooth-fade',
        name: 'Smooth Fade',
        description: 'Gentle fade transition',
        category: 'smooth',
        transition: {
            type: 'transition',
            name: 'fade',
            duration: 1.0
        }
    },
    {
        id: 'smooth-crossfade',
        name: 'Crossfade',
        description: 'Blend between clips',
        category: 'smooth',
        transition: {
            type: 'transition',
            name: 'crossfade',
            duration: 1.5
        }
    },
    {
        id: 'smooth-dissolve',
        name: 'Dissolve',
        description: 'Gradual dissolve',
        category: 'smooth',
        transition: {
            type: 'transition',
            name: 'dissolve',
            duration: 2.0
        }
    },
    {
        id: 'dynamic-wipe-left',
        name: 'Wipe Left',
        description: 'Fast wipe to left',
        category: 'dynamic',
        transition: {
            type: 'transition',
            name: 'wipe',
            duration: 0.5,
            direction: 'left'
        }
    },
    {
        id: 'dynamic-wipe-right',
        name: 'Wipe Right',
        description: 'Fast wipe to right',
        category: 'dynamic',
        transition: {
            type: 'transition',
            name: 'wipe',
            duration: 0.5,
            direction: 'right'
        }
    },
    {
        id: 'dynamic-slide-up',
        name: 'Slide Up',
        description: 'Slide upward',
        category: 'dynamic',
        transition: {
            type: 'transition',
            name: 'slide',
            duration: 0.8,
            direction: 'up'
        }
    },
    {
        id: 'creative-zoom-in',
        name: 'Zoom In',
        description: 'Zoom into next clip',
        category: 'creative',
        transition: {
            type: 'transition',
            name: 'zoom',
            duration: 1.2
        }
    }
];
