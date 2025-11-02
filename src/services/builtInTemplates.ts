/**
 * Built-in Templates
 * Pre-configured templates for common use cases
 */

import { Template, BUILTIN_TEMPLATE_IDS } from '../types/template';

export const builtInTemplates: Template[] = [
    // Social Media Templates
    {
        id: BUILTIN_TEMPLATE_IDS.INSTAGRAM_REEL,
        name: 'Instagram Reel',
        description: 'Vertical format optimized for Instagram Reels (1080x1920, 30fps)',
        category: 'social-media',
        type: 'project',
        tags: ['instagram', 'vertical', 'social', 'mobile'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        config: {
            resolution: { width: 1080, height: 1920 },
            fps: 30,
            duration: 60,
            tracks: [
                { id: 'video-1', type: 'video' },
                { id: 'audio-1', type: 'audio' },
                { id: 'text-1', type: 'text' }
            ]
        }
    },
    {
        id: BUILTIN_TEMPLATE_IDS.YOUTUBE_VIDEO,
        name: 'YouTube Video',
        description: 'Standard YouTube format (1920x1080, 60fps)',
        category: 'youtube',
        type: 'project',
        tags: ['youtube', 'horizontal', '1080p', 'hd'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        config: {
            resolution: { width: 1920, height: 1080 },
            fps: 60,
            tracks: [
                { id: 'video-1', type: 'video' },
                { id: 'video-2', type: 'video' },
                { id: 'audio-1', type: 'audio' },
                { id: 'music-1', type: 'music', defaultVolume: 0.3 },
                { id: 'text-1', type: 'text' }
            ]
        }
    },
    {
        id: BUILTIN_TEMPLATE_IDS.TIKTOK_VIDEO,
        name: 'TikTok Video',
        description: 'Vertical format for TikTok (1080x1920, 30fps)',
        category: 'social-media',
        type: 'project',
        tags: ['tiktok', 'vertical', 'social', 'mobile'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        config: {
            resolution: { width: 1080, height: 1920 },
            fps: 30,
            duration: 60,
            tracks: [
                { id: 'video-1', type: 'video' },
                { id: 'audio-1', type: 'audio' },
                { id: 'text-1', type: 'text' }
            ]
        }
    },
    {
        id: BUILTIN_TEMPLATE_IDS.YOUTUBE_SHORT,
        name: 'YouTube Shorts',
        description: 'Vertical format for YouTube Shorts (1080x1920, 30fps)',
        category: 'youtube',
        type: 'project',
        tags: ['youtube', 'shorts', 'vertical', 'mobile'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        config: {
            resolution: { width: 1080, height: 1920 },
            fps: 30,
            duration: 60,
            tracks: [
                { id: 'video-1', type: 'video' },
                { id: 'audio-1', type: 'audio' },
                { id: 'text-1', type: 'text' }
            ]
        }
    },

    // Content Type Templates
    {
        id: BUILTIN_TEMPLATE_IDS.TUTORIAL,
        name: 'Tutorial/Course',
        description: 'Professional tutorial layout with captions (1920x1080, 30fps)',
        category: 'tutorial',
        type: 'project',
        tags: ['tutorial', 'educational', 'professional', 'captions'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        config: {
            resolution: { width: 1920, height: 1080 },
            fps: 30,
            tracks: [
                { id: 'video-1', type: 'video' },
                { id: 'audio-1', type: 'audio' },
                { id: 'music-1', type: 'music', defaultVolume: 0.2 },
                { id: 'text-1', type: 'text' }
            ],
            defaultCaptionStyle: {
                fontFamily: 'Arial, sans-serif',
                fontSize: 32,
                fontWeight: 'bold',
                color: '#FFFFFF',
                backgroundColor: '#000000',
                position: {
                    vertical: 'bottom',
                    horizontal: 'center',
                    offsetY: 10
                },
                padding: 12,
                borderRadius: 4,
                shadow: true
            }
        }
    },
    {
        id: BUILTIN_TEMPLATE_IDS.VLOG,
        name: 'Vlog',
        description: 'Casual vlog style with smooth transitions (1920x1080, 30fps)',
        category: 'vlog',
        type: 'project',
        tags: ['vlog', 'casual', 'lifestyle', 'personal'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        config: {
            resolution: { width: 1920, height: 1080 },
            fps: 30,
            tracks: [
                { id: 'video-1', type: 'video' },
                { id: 'audio-1', type: 'audio' },
                { id: 'music-1', type: 'music', defaultVolume: 0.25 },
                { id: 'text-1', type: 'text' }
            ],
            defaultTransition: {
                type: 'crossfade',
                duration: 0.5
            }
        }
    },

    // Effect Presets
    {
        id: BUILTIN_TEMPLATE_IDS.CINEMATIC,
        name: 'Cinematic Look',
        description: 'Professional cinematic color grading',
        category: 'custom',
        type: 'effect',
        tags: ['cinematic', 'film', 'professional', 'color-grading'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        effects: [
            {
                id: 'cinematic-1',
                type: 'brightness',
                intensity: -10,
                enabled: true
            },
            {
                id: 'cinematic-2',
                type: 'contrast',
                intensity: 20,
                enabled: true
            },
            {
                id: 'cinematic-3',
                type: 'saturation',
                intensity: 10,
                enabled: true
            }
        ]
    },
    {
        id: BUILTIN_TEMPLATE_IDS.VINTAGE,
        name: 'Vintage Film',
        description: 'Retro film aesthetic with warm tones',
        category: 'custom',
        type: 'effect',
        tags: ['vintage', 'retro', 'film', 'warm'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        effects: [
            {
                id: 'vintage-1',
                type: 'sepia',
                intensity: 30,
                enabled: true
            },
            {
                id: 'vintage-2',
                type: 'saturation',
                intensity: -20,
                enabled: true
            }
        ]
    },
    {
        id: BUILTIN_TEMPLATE_IDS.BLACK_AND_WHITE,
        name: 'Black & White',
        description: 'Classic monochrome look',
        category: 'custom',
        type: 'effect',
        tags: ['black-and-white', 'monochrome', 'classic'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        effects: [
            {
                id: 'bw-1',
                type: 'grayscale',
                intensity: 100,
                enabled: true
            },
            {
                id: 'bw-2',
                type: 'contrast',
                intensity: 15,
                enabled: true
            }
        ]
    },

    // Caption Style Templates
    {
        id: BUILTIN_TEMPLATE_IDS.MODERN_CAPTIONS,
        name: 'Modern Captions',
        description: 'Clean, modern caption style with subtle background',
        category: 'custom',
        type: 'caption',
        tags: ['captions', 'modern', 'clean', 'professional'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        style: {
            fontFamily: 'Inter, Arial, sans-serif',
            fontSize: 36,
            fontWeight: '600',
            color: '#FFFFFF',
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            position: {
                vertical: 'bottom',
                horizontal: 'center',
                offsetY: 10
            },
            padding: 16,
            borderRadius: 8,
            shadow: true
        }
    },
    {
        id: BUILTIN_TEMPLATE_IDS.BOLD_CAPTIONS,
        name: 'Bold Captions',
        description: 'Eye-catching bold captions with stroke',
        category: 'custom',
        type: 'caption',
        tags: ['captions', 'bold', 'attention-grabbing'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        style: {
            fontFamily: 'Impact, Arial Black, sans-serif',
            fontSize: 48,
            fontWeight: '900',
            color: '#FFFF00',
            outline: {
                color: '#000000',
                width: 3
            },
            position: {
                vertical: 'center',
                horizontal: 'center'
            },
            shadow: true
        }
    },

    // Export Presets
    {
        id: 'youtube-1080p-export',
        name: 'YouTube 1080p',
        description: 'Optimized for YouTube (1920x1080, 60fps, high quality)',
        category: 'youtube',
        type: 'export',
        tags: ['youtube', '1080p', 'high-quality'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        platform: 'youtube',
        settings: {
            resolution: '1080p',
            fps: 60,
            format: 'mp4',
            quality: 'high',
            codec: 'h264'
        }
    },
    {
        id: 'instagram-export',
        name: 'Instagram Reel',
        description: 'Optimized for Instagram Reels (1080x1920, 30fps)',
        category: 'social-media',
        type: 'export',
        tags: ['instagram', 'vertical', 'mobile'],
        isBuiltIn: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        platform: 'instagram',
        settings: {
            resolution: '1080p',
            fps: 30,
            format: 'mp4',
            quality: 'high',
            codec: 'h264'
        }
    }
];
