/**
 * Call-to-Action (CTA) Animation Type Definitions
 * For adding animated overlays like Subscribe, Like, Follow, etc.
 */

/**
 * Animation types for CTA elements
 */
export type CTAAnimationType =
    | 'bounce'
    | 'pulse'
    | 'shake'
    | 'swing'
    | 'tada'
    | 'wobble'
    | 'jello'
    | 'heartbeat'
    | 'flash'
    | 'slideInLeft'
    | 'slideInRight'
    | 'slideInUp'
    | 'slideInDown'
    | 'fadeIn'
    | 'zoomIn'
    | 'rotateIn'
    | 'flipInX'
    | 'flipInY';

/**
 * CTA element position on screen
 */
export interface CTAPosition {
    x: number; // percentage (0-100)
    y: number; // percentage (0-100)
    anchor?: 'top-left' | 'top-center' | 'top-right' | 'center-left' | 'center' | 'center-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
}

/**
 * CTA style configuration
 */
export interface CTAStyle {
    backgroundColor: string;
    textColor: string;
    borderColor?: string;
    borderWidth?: number;
    borderRadius?: number;
    fontSize: number;
    fontFamily: string;
    fontWeight: string;
    padding: {
        top: number;
        right: number;
        bottom: number;
        left: number;
    };
    shadow?: {
        offsetX: number;
        offsetY: number;
        blur: number;
        color: string;
    };
    opacity: number;
}

/**
 * CTA animation configuration
 */
export interface CTAAnimation {
    type: CTAAnimationType;
    duration: number; // seconds
    delay: number; // seconds
    iterations: number | 'infinite';
    direction?: 'normal' | 'reverse' | 'alternate' | 'alternate-reverse';
    easing?: 'linear' | 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out';
}

/**
 * CTA element (can include icon, text, or both)
 */
export interface CTAElement {
    id: string;
    type: 'text' | 'icon' | 'button' | 'custom';
    content: string; // Text or icon name/emoji
    position: CTAPosition;
    style: CTAStyle;
    animation: CTAAnimation;
    startTime: number; // When CTA appears in video (seconds)
    duration: number; // How long CTA stays visible (seconds)
    clickAction?: {
        url?: string;
        timestamp?: number; // Jump to this time in video
    };
}

/**
 * Pre-built CTA preset templates
 */
export interface CTAPreset {
    id: string;
    name: string;
    description: string;
    category: CTACategory;
    thumbnail?: string;
    elements: Omit<CTAElement, 'id' | 'startTime'>[];
    defaultDuration: number;
    tags: string[];
}

/**
 * CTA categories for organizing presets
 */
export type CTACategory =
    | 'subscribe'
    | 'like-comment'
    | 'follow'
    | 'click'
    | 'notification'
    | 'info'
    | 'social'
    | 'custom';

/**
 * Timeline CTA overlay (placed on timeline)
 */
export interface CTAOverlay {
    id: string;
    presetId: string;
    trackId: string;
    startTime: number;
    duration: number;
    elements: CTAElement[];
    isLocked: boolean;
}
