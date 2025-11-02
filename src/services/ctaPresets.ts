/**
 * Pre-built CTA Animation Presets
 * Popular call-to-action overlays for YouTube, social media, etc.
 */

import { CTAPreset, CTACategory } from '../types/cta';

export const ctaPresets: CTAPreset[] = [
    // ========== SUBSCRIBE PRESETS ==========
    {
        id: 'subscribe-bounce-red',
        name: 'Subscribe - Red Bounce',
        description: 'Classic red subscribe button with bounce animation',
        category: 'subscribe',
        defaultDuration: 5,
        tags: ['subscribe', 'youtube', 'bounce', 'red'],
        elements: [
            {
                type: 'button',
                content: '🔔 SUBSCRIBE',
                position: { x: 50, y: 85, anchor: 'bottom-center' },
                style: {
                    backgroundColor: '#FF0000',
                    textColor: '#FFFFFF',
                    borderRadius: 25,
                    fontSize: 24,
                    fontFamily: 'Arial, sans-serif',
                    fontWeight: 'bold',
                    padding: { top: 12, right: 30, bottom: 12, left: 30 },
                    shadow: {
                        offsetX: 0,
                        offsetY: 4,
                        blur: 12,
                        color: 'rgba(0, 0, 0, 0.3)'
                    },
                    opacity: 1
                },
                animation: {
                    type: 'bounce',
                    duration: 1,
                    delay: 0,
                    iterations: 'infinite',
                    easing: 'ease-in-out'
                },
                duration: 5
            }
        ]
    },

    {
        id: 'subscribe-pulse-glow',
        name: 'Subscribe - Pulse Glow',
        description: 'Glowing subscribe button with pulse effect',
        category: 'subscribe',
        defaultDuration: 6,
        tags: ['subscribe', 'youtube', 'pulse', 'glow'],
        elements: [
            {
                type: 'button',
                content: '👆 SUBSCRIBE',
                position: { x: 50, y: 15, anchor: 'top-center' },
                style: {
                    backgroundColor: '#CC0000',
                    textColor: '#FFFFFF',
                    borderColor: '#FFFFFF',
                    borderWidth: 3,
                    borderRadius: 30,
                    fontSize: 28,
                    fontFamily: 'Impact, Arial Black, sans-serif',
                    fontWeight: '900',
                    padding: { top: 14, right: 35, bottom: 14, left: 35 },
                    shadow: {
                        offsetX: 0,
                        offsetY: 0,
                        blur: 20,
                        color: 'rgba(255, 0, 0, 0.8)'
                    },
                    opacity: 1
                },
                animation: {
                    type: 'pulse',
                    duration: 1.5,
                    delay: 0,
                    iterations: 'infinite',
                    easing: 'ease-in-out'
                },
                duration: 6
            }
        ]
    },

    // ========== LIKE & COMMENT PRESETS ==========
    {
        id: 'like-comment-slide',
        name: 'Like & Comment - Slide In',
        description: 'Like and comment reminder with slide animation',
        category: 'like-comment',
        defaultDuration: 4,
        tags: ['like', 'comment', 'slide', 'engagement'],
        elements: [
            {
                type: 'button',
                content: '👍 LIKE',
                position: { x: 15, y: 85, anchor: 'bottom-left' },
                style: {
                    backgroundColor: '#2196F3',
                    textColor: '#FFFFFF',
                    borderRadius: 20,
                    fontSize: 20,
                    fontFamily: 'Arial, sans-serif',
                    fontWeight: 'bold',
                    padding: { top: 10, right: 20, bottom: 10, left: 20 },
                    shadow: {
                        offsetX: 2,
                        offsetY: 2,
                        blur: 8,
                        color: 'rgba(0, 0, 0, 0.3)'
                    },
                    opacity: 1
                },
                animation: {
                    type: 'slideInLeft',
                    duration: 0.6,
                    delay: 0,
                    iterations: 1,
                    easing: 'ease-out'
                },
                duration: 4
            },
            {
                type: 'button',
                content: '💬 COMMENT',
                position: { x: 85, y: 85, anchor: 'bottom-right' },
                style: {
                    backgroundColor: '#4CAF50',
                    textColor: '#FFFFFF',
                    borderRadius: 20,
                    fontSize: 20,
                    fontFamily: 'Arial, sans-serif',
                    fontWeight: 'bold',
                    padding: { top: 10, right: 20, bottom: 10, left: 20 },
                    shadow: {
                        offsetX: 2,
                        offsetY: 2,
                        blur: 8,
                        color: 'rgba(0, 0, 0, 0.3)'
                    },
                    opacity: 1
                },
                animation: {
                    type: 'slideInRight',
                    duration: 0.6,
                    delay: 0.2,
                    iterations: 1,
                    easing: 'ease-out'
                },
                duration: 4
            }
        ]
    },

    {
        id: 'like-comment-shake',
        name: 'Like & Comment - Shake',
        description: 'Attention-grabbing shake animation for engagement',
        category: 'like-comment',
        defaultDuration: 5,
        tags: ['like', 'comment', 'shake', 'attention'],
        elements: [
            {
                type: 'button',
                content: '👍 LIKE 💬 COMMENT',
                position: { x: 50, y: 90, anchor: 'bottom-center' },
                style: {
                    backgroundColor: '#9C27B0',
                    textColor: '#FFFFFF',
                    borderRadius: 25,
                    fontSize: 22,
                    fontFamily: 'Arial, sans-serif',
                    fontWeight: 'bold',
                    padding: { top: 12, right: 28, bottom: 12, left: 28 },
                    shadow: {
                        offsetX: 0,
                        offsetY: 4,
                        blur: 10,
                        color: 'rgba(0, 0, 0, 0.4)'
                    },
                    opacity: 1
                },
                animation: {
                    type: 'shake',
                    duration: 0.8,
                    delay: 0.5,
                    iterations: 3,
                    easing: 'ease-in-out'
                },
                duration: 5
            }
        ]
    },

    // ========== FOLLOW PRESETS ==========
    {
        id: 'follow-tada',
        name: 'Follow Me - Tada',
        description: 'Celebratory follow button with tada animation',
        category: 'follow',
        defaultDuration: 4,
        tags: ['follow', 'social', 'tada', 'celebration'],
        elements: [
            {
                type: 'button',
                content: '✨ FOLLOW ME',
                position: { x: 50, y: 10, anchor: 'top-center' },
                style: {
                    backgroundColor: '#E91E63',
                    textColor: '#FFFFFF',
                    borderRadius: 30,
                    fontSize: 26,
                    fontFamily: 'Arial, sans-serif',
                    fontWeight: 'bold',
                    padding: { top: 14, right: 32, bottom: 14, left: 32 },
                    shadow: {
                        offsetX: 0,
                        offsetY: 6,
                        blur: 15,
                        color: 'rgba(233, 30, 99, 0.5)'
                    },
                    opacity: 1
                },
                animation: {
                    type: 'tada',
                    duration: 1.2,
                    delay: 0,
                    iterations: 2,
                    easing: 'ease-in-out'
                },
                duration: 4
            }
        ]
    },

    {
        id: 'follow-swing',
        name: 'Follow - Swing',
        description: 'Swinging follow button for Instagram/TikTok',
        category: 'follow',
        defaultDuration: 5,
        tags: ['follow', 'instagram', 'tiktok', 'swing'],
        elements: [
            {
                type: 'button',
                content: '🌟 FOLLOW',
                position: { x: 90, y: 50, anchor: 'center-right' },
                style: {
                    backgroundColor: 'linear-gradient(45deg, #405DE6, #5851DB, #833AB4, #C13584, #E1306C, #FD1D1D)',
                    textColor: '#FFFFFF',
                    borderRadius: 20,
                    fontSize: 22,
                    fontFamily: 'Arial, sans-serif',
                    fontWeight: 'bold',
                    padding: { top: 12, right: 25, bottom: 12, left: 25 },
                    shadow: {
                        offsetX: 0,
                        offsetY: 4,
                        blur: 12,
                        color: 'rgba(0, 0, 0, 0.3)'
                    },
                    opacity: 1
                },
                animation: {
                    type: 'swing',
                    duration: 1,
                    delay: 0,
                    iterations: 'infinite',
                    easing: 'ease-in-out'
                },
                duration: 5
            }
        ]
    },

    // ========== CLICK/LINK PRESETS ==========
    {
        id: 'click-here-pulse',
        name: 'Click Here - Pulse',
        description: 'Pulsing click here button',
        category: 'click',
        defaultDuration: 6,
        tags: ['click', 'link', 'pulse', 'cta'],
        elements: [
            {
                type: 'button',
                content: '👉 CLICK HERE',
                position: { x: 50, y: 50, anchor: 'center' },
                style: {
                    backgroundColor: '#FF5722',
                    textColor: '#FFFFFF',
                    borderRadius: 35,
                    fontSize: 30,
                    fontFamily: 'Arial, sans-serif',
                    fontWeight: 'bold',
                    padding: { top: 16, right: 40, bottom: 16, left: 40 },
                    shadow: {
                        offsetX: 0,
                        offsetY: 8,
                        blur: 20,
                        color: 'rgba(255, 87, 34, 0.5)'
                    },
                    opacity: 1
                },
                animation: {
                    type: 'pulse',
                    duration: 1.5,
                    delay: 0,
                    iterations: 'infinite',
                    easing: 'ease-in-out'
                },
                duration: 6
            }
        ]
    },

    {
        id: 'link-description-bounce',
        name: 'Link in Description',
        description: 'Bouncing link reminder',
        category: 'click',
        defaultDuration: 4,
        tags: ['link', 'description', 'bounce', 'youtube'],
        elements: [
            {
                type: 'button',
                content: '🔗 LINK IN DESCRIPTION',
                position: { x: 50, y: 85, anchor: 'bottom-center' },
                style: {
                    backgroundColor: '#009688',
                    textColor: '#FFFFFF',
                    borderRadius: 25,
                    fontSize: 20,
                    fontFamily: 'Arial, sans-serif',
                    fontWeight: 'bold',
                    padding: { top: 12, right: 30, bottom: 12, left: 30 },
                    shadow: {
                        offsetX: 0,
                        offsetY: 4,
                        blur: 10,
                        color: 'rgba(0, 0, 0, 0.3)'
                    },
                    opacity: 1
                },
                animation: {
                    type: 'bounce',
                    duration: 1,
                    delay: 0,
                    iterations: 'infinite',
                    easing: 'ease-in-out'
                },
                duration: 4
            }
        ]
    },

    // ========== NOTIFICATION PRESETS ==========
    {
        id: 'bell-notification-shake',
        name: 'Turn On Notifications',
        description: 'Bell icon with shake animation',
        category: 'notification',
        defaultDuration: 5,
        tags: ['notification', 'bell', 'shake', 'youtube'],
        elements: [
            {
                type: 'icon',
                content: '🔔',
                position: { x: 20, y: 20, anchor: 'top-left' },
                style: {
                    backgroundColor: 'transparent',
                    textColor: '#FFD700',
                    borderRadius: 0,
                    fontSize: 48,
                    fontFamily: 'Arial, sans-serif',
                    fontWeight: 'normal',
                    padding: { top: 0, right: 0, bottom: 0, left: 0 },
                    shadow: {
                        offsetX: 0,
                        offsetY: 4,
                        blur: 8,
                        color: 'rgba(255, 215, 0, 0.6)'
                    },
                    opacity: 1
                },
                animation: {
                    type: 'shake',
                    duration: 0.5,
                    delay: 0,
                    iterations: 'infinite',
                    easing: 'ease-in-out'
                },
                duration: 5
            },
            {
                type: 'text',
                content: 'Turn On Notifications!',
                position: { x: 25, y: 25, anchor: 'top-left' },
                style: {
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    textColor: '#FFFFFF',
                    borderRadius: 8,
                    fontSize: 16,
                    fontFamily: 'Arial, sans-serif',
                    fontWeight: 'bold',
                    padding: { top: 6, right: 12, bottom: 6, left: 12 },
                    opacity: 1
                },
                animation: {
                    type: 'fadeIn',
                    duration: 0.5,
                    delay: 0.3,
                    iterations: 1,
                    easing: 'ease-in'
                },
                duration: 5
            }
        ]
    },

    // ========== INFO/TEXT PRESETS ==========
    {
        id: 'info-box-slide',
        name: 'Info Box - Slide Up',
        description: 'Information box sliding from bottom',
        category: 'info',
        defaultDuration: 4,
        tags: ['info', 'text', 'slide', 'banner'],
        elements: [
            {
                type: 'text',
                content: 'Important Information',
                position: { x: 50, y: 90, anchor: 'bottom-center' },
                style: {
                    backgroundColor: '#424242',
                    textColor: '#FFFFFF',
                    borderRadius: 10,
                    fontSize: 20,
                    fontFamily: 'Arial, sans-serif',
                    fontWeight: '600',
                    padding: { top: 12, right: 24, bottom: 12, left: 24 },
                    shadow: {
                        offsetX: 0,
                        offsetY: -2,
                        blur: 10,
                        color: 'rgba(0, 0, 0, 0.5)'
                    },
                    opacity: 0.95
                },
                animation: {
                    type: 'slideInUp',
                    duration: 0.6,
                    delay: 0,
                    iterations: 1,
                    easing: 'ease-out'
                },
                duration: 4
            }
        ]
    },

    {
        id: 'promo-flash',
        name: 'Promo Flash',
        description: 'Flashing promotional banner',
        category: 'info',
        defaultDuration: 5,
        tags: ['promo', 'sale', 'flash', 'banner'],
        elements: [
            {
                type: 'button',
                content: '🔥 LIMITED OFFER 🔥',
                position: { x: 50, y: 10, anchor: 'top-center' },
                style: {
                    backgroundColor: '#FF6F00',
                    textColor: '#FFFFFF',
                    borderRadius: 8,
                    fontSize: 24,
                    fontFamily: 'Impact, Arial Black, sans-serif',
                    fontWeight: '900',
                    padding: { top: 10, right: 30, bottom: 10, left: 30 },
                    shadow: {
                        offsetX: 0,
                        offsetY: 4,
                        blur: 12,
                        color: 'rgba(255, 111, 0, 0.6)'
                    },
                    opacity: 1
                },
                animation: {
                    type: 'flash',
                    duration: 1,
                    delay: 0,
                    iterations: 'infinite',
                    easing: 'linear'
                },
                duration: 5
            }
        ]
    },

    // ========== SOCIAL MEDIA PRESETS ==========
    {
        id: 'social-handles-zoom',
        name: 'Social Media Handles',
        description: 'Social media handles with zoom animation',
        category: 'social',
        defaultDuration: 6,
        tags: ['social', 'instagram', 'twitter', 'handles'],
        elements: [
            {
                type: 'text',
                content: '@YourUsername',
                position: { x: 10, y: 10, anchor: 'top-left' },
                style: {
                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                    textColor: '#FFFFFF',
                    borderRadius: 15,
                    fontSize: 18,
                    fontFamily: 'Arial, sans-serif',
                    fontWeight: 'bold',
                    padding: { top: 8, right: 16, bottom: 8, left: 16 },
                    opacity: 1
                },
                animation: {
                    type: 'zoomIn',
                    duration: 0.5,
                    delay: 0,
                    iterations: 1,
                    easing: 'ease-out'
                },
                duration: 6
            }
        ]
    }
];

/**
 * Get preset by ID
 */
export function getCTAPreset(id: string): CTAPreset | undefined {
    return ctaPresets.find(preset => preset.id === id);
}

/**
 * Get presets by category
 */
export function getCTAPresetsByCategory(category: CTACategory): CTAPreset[] {
    return ctaPresets.filter(preset => preset.category === category);
}

/**
 * Get all categories with preset counts
 */
export function getCTACategories() {
    const categories = new Map<CTACategory, number>();
    ctaPresets.forEach(preset => {
        categories.set(preset.category, (categories.get(preset.category) || 0) + 1);
    });
    return Array.from(categories.entries()).map(([category, count]) => ({
        category,
        count,
        label: getCategoryLabel(category)
    }));
}

/**
 * Get user-friendly category label
 */
function getCategoryLabel(category: CTACategory): string {
    const labels: Record<CTACategory, string> = {
        'subscribe': 'Subscribe',
        'like-comment': 'Like & Comment',
        'follow': 'Follow',
        'click': 'Click/Link',
        'notification': 'Notifications',
        'info': 'Information',
        'social': 'Social Media',
        'custom': 'Custom'
    };
    return labels[category];
}
