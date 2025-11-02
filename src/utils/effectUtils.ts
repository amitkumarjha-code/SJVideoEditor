import { FilterEffect } from '../types/timeline';

export function effectToCSSFilter(effect: FilterEffect): string {
    if (!effect.enabled) return '';

    switch (effect.type) {
        case 'brightness':
            return `brightness(${effect.intensity}%)`;
        case 'contrast':
            return `contrast(${effect.intensity}%)`;
        case 'saturation':
            return `saturate(${effect.intensity}%)`;
        case 'blur':
            return `blur(${effect.intensity}px)`;
        case 'grayscale':
            return `grayscale(${effect.intensity}%)`;
        case 'sepia':
            return `sepia(${effect.intensity}%)`;
        case 'hue-rotate':
            return `hue-rotate(${effect.intensity}deg)`;
        case 'invert':
            return `invert(${effect.intensity}%)`;
        default:
            return '';
    }
}

export function effectsToCSSFilter(effects: FilterEffect[]): string {
    return effects
        .filter(effect => effect.enabled)
        .map(effect => effectToCSSFilter(effect))
        .filter(filter => filter !== '')
        .join(' ');
}
