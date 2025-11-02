/**
 * Template System Type Definitions
 * Enables users to save and reuse editing configurations
 */

import { FilterEffect, TransitionEffect } from './timeline';
import { CaptionStyle } from './caption';
import { ExportSettings } from './export';

// Helper type for transition names
export type TransitionType = TransitionEffect['name'];

/**
 * Base template interface
 */
export interface BaseTemplate {
    id: string;
    name: string;
    description?: string;
    category: TemplateCategory;
    thumbnail?: string;
    tags: string[];
    createdAt: number;
    updatedAt: number;
    isBuiltIn: boolean;
    author?: string;
}

/**
 * Template categories
 */
export type TemplateCategory =
    | 'social-media'
    | 'youtube'
    | 'tutorial'
    | 'vlog'
    | 'presentation'
    | 'advertisement'
    | 'wedding'
    | 'gaming'
    | 'music-video'
    | 'custom';

/**
 * Project template (full timeline configuration)
 */
export interface ProjectTemplate extends BaseTemplate {
    type: 'project';
    config: {
        resolution: { width: number; height: number };
        fps: number;
        duration?: number;
        tracks: Array<{
            id: string;
            type: 'video' | 'audio' | 'text' | 'music';
            defaultEffects?: FilterEffect[];
            defaultVolume?: number;
        }>;
        defaultTransition?: {
            type: TransitionType;
            duration: number;
        };
        defaultCaptionStyle?: CaptionStyle;
        backgroundMusic?: {
            url: string;
            volume: number;
            fadeIn: number;
            fadeOut: number;
        };
    };
}

/**
 * Effect preset template
 */
export interface EffectPreset extends BaseTemplate {
    type: 'effect';
    effects: FilterEffect[];
    preview?: {
        beforeImage: string;
        afterImage: string;
    };
}

/**
 * Transition preset template
 */
export interface TransitionPreset extends BaseTemplate {
    type: 'transition';
    transition: {
        type: TransitionType;
        duration: number;
        easing?: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';
    };
    preview?: {
        video: string;
        thumbnail: string;
    };
}

/**
 * Caption style template
 */
export interface CaptionStyleTemplate extends BaseTemplate {
    type: 'caption';
    style: CaptionStyle;
    preview?: {
        sampleText: string;
        image: string;
    };
}

/**
 * Export preset template
 */
export interface ExportPreset extends BaseTemplate {
    type: 'export';
    settings: ExportSettings;
    platform?: 'youtube' | 'instagram' | 'tiktok' | 'facebook' | 'twitter' | 'custom';
}

/**
 * Text style preset
 */
export interface TextStylePreset extends BaseTemplate {
    type: 'text';
    style: {
        fontFamily: string;
        fontSize: number;
        fontWeight: string;
        color: string;
        backgroundColor?: string;
        stroke?: string;
        strokeWidth?: number;
        shadow?: string;
        opacity: number;
        position?: 'top' | 'center' | 'bottom';
        animation?: {
            type: 'fade' | 'slide' | 'bounce' | 'typewriter';
            duration: number;
        };
    };
    preview?: {
        sampleText: string;
        image: string;
    };
}

/**
 * Color grading preset
 */
export interface ColorGradingPreset extends BaseTemplate {
    type: 'color-grading';
    adjustments: {
        brightness: number;
        contrast: number;
        saturation: number;
        temperature: number;
        tint: number;
        highlights: number;
        shadows: number;
        vibrance: number;
    };
    lut?: string; // LUT file URL
    preview?: {
        beforeImage: string;
        afterImage: string;
    };
}

/**
 * Audio ducking preset
 */
export interface AudioDuckingPreset extends BaseTemplate {
    type: 'audio-ducking';
    config: {
        targetLevel: number;
        fadeInDuration: number;
        fadeOutDuration: number;
        threshold: number;
    };
}

/**
 * Union type for all template types
 */
export type Template =
    | ProjectTemplate
    | EffectPreset
    | TransitionPreset
    | CaptionStyleTemplate
    | ExportPreset
    | TextStylePreset
    | ColorGradingPreset
    | AudioDuckingPreset;

/**
 * Template collection (group of templates)
 */
export interface TemplateCollection {
    id: string;
    name: string;
    description?: string;
    templates: Template[];
    createdAt: number;
    updatedAt: number;
}

/**
 * Template filter options
 */
export interface TemplateFilterOptions {
    type?: Template['type'];
    category?: TemplateCategory;
    tags?: string[];
    searchQuery?: string;
    isBuiltIn?: boolean;
}

/**
 * Template sort options
 */
export type TemplateSortBy = 'name' | 'createdAt' | 'updatedAt' | 'category';
export type TemplateSortOrder = 'asc' | 'desc';

/**
 * Template usage statistics
 */
export interface TemplateStats {
    templateId: string;
    usageCount: number;
    lastUsed: number;
    averageRating?: number;
    totalRatings?: number;
}

/**
 * Built-in template IDs
 */
export const BUILTIN_TEMPLATE_IDS = {
    // Social Media
    INSTAGRAM_REEL: 'instagram-reel-template',
    INSTAGRAM_STORY: 'instagram-story-template',
    TIKTOK_VIDEO: 'tiktok-video-template',
    YOUTUBE_SHORT: 'youtube-short-template',
    YOUTUBE_VIDEO: 'youtube-video-template',
    FACEBOOK_VIDEO: 'facebook-video-template',
    TWITTER_VIDEO: 'twitter-video-template',

    // Content Types
    TUTORIAL: 'tutorial-template',
    VLOG: 'vlog-template',
    PRESENTATION: 'presentation-template',
    PRODUCT_DEMO: 'product-demo-template',
    TESTIMONIAL: 'testimonial-template',

    // Effects
    CINEMATIC: 'cinematic-effect-preset',
    VINTAGE: 'vintage-effect-preset',
    WARM: 'warm-effect-preset',
    COOL: 'cool-effect-preset',
    BLACK_AND_WHITE: 'bw-effect-preset',

    // Captions
    MODERN_CAPTIONS: 'modern-caption-style',
    MINIMAL_CAPTIONS: 'minimal-caption-style',
    BOLD_CAPTIONS: 'bold-caption-style',
    TYPEWRITER_CAPTIONS: 'typewriter-caption-style',

    // Transitions
    SMOOTH_FADE: 'smooth-fade-transition',
    QUICK_CUT: 'quick-cut-transition',
    CINEMATIC_WIPE: 'cinematic-wipe-transition',
} as const;

/**
 * Template validation
 */
export interface TemplateValidationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
}

/**
 * Template export/import format
 */
export interface TemplateExportData {
    version: string;
    exportedAt: number;
    templates: Template[];
    collections?: TemplateCollection[];
}
