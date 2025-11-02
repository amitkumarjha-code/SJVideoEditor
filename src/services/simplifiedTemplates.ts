/**
 * Simplified Template Presets
 * Focus on 2 main scenarios: YouTube Creator and Brand Videos
 */

import { ProjectTemplate } from '../types/template';
import { DEFAULT_WATERMARK_CONFIG, WatermarkConfig } from '../components/Branding/WatermarkLogo';

export interface ProjectTemplateWithWatermark extends ProjectTemplate {
    watermark?: WatermarkConfig;
}

// Use a fixed timestamp for templates
const TEMPLATE_TIMESTAMP = 1698969600000; // Fixed date for templates

/**
 * YouTube Creator Templates
 * For content creators who need both long-form and shorts
 */
export const youtubeCreatorTemplates: ProjectTemplateWithWatermark[] = [
    // YouTube Long-Form Video
    {
        id: 'youtube-longform-tlt',
        name: 'YouTube Video (theLittleTsunami)',
        description: 'Professional long-form YouTube content with watermark (1920x1080, 60fps)',
        category: 'youtube' as const,
        type: 'project' as const,
        tags: ['youtube', 'longform', '1080p', 'creator', 'watermark'],
        isBuiltIn: true,
        createdAt: TEMPLATE_TIMESTAMP,
        updatedAt: TEMPLATE_TIMESTAMP,
        config: {
            resolution: { width: 1920, height: 1080 },
            fps: 60,
            tracks: [
                { id: 'video-1', type: 'video' as const },
                { id: 'video-2', type: 'video' as const }, // For B-roll
                { id: 'audio-1', type: 'audio' as const },
                { id: 'music-1', type: 'music' as const, defaultVolume: 0.25 },
                { id: 'text-1', type: 'text' as const }
            ],
            defaultTransition: {
                type: 'crossfade' as const,
                duration: 0.5
            },
            defaultCaptionStyle: {
                fontFamily: 'Arial, sans-serif',
                fontSize: 42,
                fontWeight: '700',
                color: '#FFFFFF',
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                position: {
                    vertical: 'bottom' as const,
                    horizontal: 'center' as const,
                    offsetY: 15
                },
                padding: 16,
                borderRadius: 8,
                shadow: true
            }
        },
        watermark: {
            ...DEFAULT_WATERMARK_CONFIG,
            position: 'bottom-right',
            size: 100,
            opacity: 0.6,
            style: 'gradient'
        }
    },

    // YouTube Shorts
    {
        id: 'youtube-shorts-tlt',
        name: 'YouTube Shorts (theLittleTsunami)',
        description: 'Vertical short-form content with watermark (1080x1920, 30fps)',
        category: 'youtube' as const,
        type: 'project' as const,
        tags: ['youtube', 'shorts', 'vertical', 'mobile', 'watermark'],
        isBuiltIn: true,
        createdAt: TEMPLATE_TIMESTAMP,
        updatedAt: TEMPLATE_TIMESTAMP,
        config: {
            resolution: { width: 1080, height: 1920 },
            fps: 30,
            duration: 60,
            tracks: [
                { id: 'video-1', type: 'video' as const },
                { id: 'audio-1', type: 'audio' as const },
                { id: 'text-1', type: 'text' as const }
            ],
            defaultTransition: {
                type: 'slide' as const,
                duration: 0.3
            },
            defaultCaptionStyle: {
                fontFamily: 'Impact, Arial Black, sans-serif',
                fontSize: 52,
                fontWeight: '900',
                color: '#FFFF00',
                outline: {
                    color: '#000000',
                    width: 4
                },
                position: {
                    vertical: 'center' as const,
                    horizontal: 'center' as const
                },
                shadow: true
            }
        },
        watermark: {
            ...DEFAULT_WATERMARK_CONFIG,
            position: 'top-right',
            size: 80,
            opacity: 0.7,
            style: 'light' // Light watermark works better on varied backgrounds
        }
    }
];

/**
 * Brand Template
 * For companies creating consistent branded videos
 */
export const brandTemplate: ProjectTemplateWithWatermark = {
    id: 'brand-video-tlt',
    name: 'Brand Video (theLittleTsunami)',
    description: 'Professional branded content with consistent styling and watermark',
    category: 'custom' as const,
    type: 'project' as const,
    tags: ['brand', 'professional', 'corporate', 'watermark', 'consistent'],
    isBuiltIn: true,
    createdAt: TEMPLATE_TIMESTAMP,
    updatedAt: TEMPLATE_TIMESTAMP,
    config: {
        resolution: { width: 1920, height: 1080 },
        fps: 30,
        tracks: [
            { id: 'video-1', type: 'video' as const },
            { id: 'video-2', type: 'video' as const }, // For logo overlay/PIP
            { id: 'audio-1', type: 'audio' as const },
            { id: 'music-1', type: 'music' as const, defaultVolume: 0.2 }, // Lower for professional feel
            { id: 'text-1', type: 'text' as const }
        ],
        defaultTransition: {
            type: 'fade' as const,
            duration: 1.0 // Slower, more professional
        },
        defaultCaptionStyle: {
            // Brand colors - cyan gradient theme matching watermark
            fontFamily: 'Arial, Helvetica, sans-serif',
            fontSize: 38,
            fontWeight: '600',
            color: '#06b6d4', // Cyan brand color
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            outline: {
                color: '#3b82f6', // Blue accent
                width: 1
            },
            position: {
                vertical: 'bottom' as const,
                horizontal: 'center' as const,
                offsetY: 12
            },
            padding: 18,
            borderRadius: 6,
            shadow: true
        },
        backgroundMusic: {
            url: '', // User will add their brand music
            volume: 0.2,
            fadeIn: 2,
            fadeOut: 3
        }
    },
    watermark: {
        enabled: true,
        position: 'bottom-right',
        size: 120,
        opacity: 0.8, // More prominent for brand videos
        style: 'gradient' // Full color gradient for brand identity
    }
};

/**
 * All simplified templates
 */
export const simplifiedTemplates: ProjectTemplateWithWatermark[] = [
    ...youtubeCreatorTemplates,
    brandTemplate
];

/**
 * Template categories for easy filtering
 */
export const templateCategories = {
    youtube: {
        name: 'YouTube Creator',
        description: 'Templates for YouTube content creators',
        icon: '📺',
        templates: youtubeCreatorTemplates
    },
    brand: {
        name: 'Brand Videos',
        description: 'Professional branded content',
        icon: '🏢',
        templates: [brandTemplate]
    }
};

/**
 * Get template by ID
 */
export function getTemplateById(id: string): ProjectTemplateWithWatermark | null {
    return simplifiedTemplates.find(t => t.id === id) || null;
}

/**
 * Apply template to create new project configuration
 */
export function applyTemplate(template: ProjectTemplateWithWatermark) {
    const projectConfig = {
        name: `New ${template.name}`,
        resolution: template.config.resolution,
        fps: template.config.fps,
        duration: template.config.duration,
        tracks: template.config.tracks,
        defaultTransition: template.config.defaultTransition,
        defaultCaptionStyle: template.config.defaultCaptionStyle,
        backgroundMusic: template.config.backgroundMusic,
        watermark: template.watermark
    };

    return projectConfig;
}
