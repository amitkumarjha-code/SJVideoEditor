import { TimelineClip } from '../types/timeline';

/**
 * Check if music clips cover the entire video duration
 */
export function checkMusicCoverage(musicClips: TimelineClip[], videoDuration: number): {
    isCovered: boolean;
    gaps: Array<{ start: number; end: number }>;
} {
    if (musicClips.length === 0) {
        return { isCovered: false, gaps: [{ start: 0, end: videoDuration }] };
    }

    // Sort clips by start time
    const sortedClips = [...musicClips].sort((a, b) => a.startTime - b.startTime);
    const gaps: Array<{ start: number; end: number }> = [];

    // Check if there's a gap at the beginning
    if (sortedClips[0].startTime > 0) {
        gaps.push({ start: 0, end: sortedClips[0].startTime });
    }

    // Check gaps between clips
    for (let i = 0; i < sortedClips.length - 1; i++) {
        const currentEnd = sortedClips[i].startTime + sortedClips[i].duration;
        const nextStart = sortedClips[i + 1].startTime;

        if (nextStart > currentEnd) {
            gaps.push({ start: currentEnd, end: nextStart });
        }
    }

    // Check if there's a gap at the end
    const lastClip = sortedClips[sortedClips.length - 1];
    const lastClipEnd = lastClip.startTime + lastClip.duration;
    if (lastClipEnd < videoDuration) {
        gaps.push({ start: lastClipEnd, end: videoDuration });
    }

    return { isCovered: gaps.length === 0, gaps };
}

/**
 * Calculate how many times to loop a music track to cover the video duration
 */
export function calculateLoopCount(musicDuration: number, videoDuration: number): number {
    if (musicDuration >= videoDuration) {
        return 1;
    }
    return Math.ceil(videoDuration / musicDuration);
}

/**
 * Generate looped music clips to cover the entire video duration
 */
export function generateLoopedMusicClips(
    musicClip: TimelineClip,
    videoDuration: number,
    musicDuration: number
): TimelineClip[] {
    const loopCount = calculateLoopCount(musicDuration, videoDuration);
    const loopedClips: TimelineClip[] = [];

    for (let i = 0; i < loopCount; i++) {
        const startTime = i * musicDuration;
        const remainingDuration = videoDuration - startTime;
        const clipDuration = Math.min(musicDuration, remainingDuration);

        loopedClips.push({
            ...musicClip,
            id: `${musicClip.id}_loop_${i}`,
            startTime,
            duration: clipDuration,
            // Add fade out to the last loop
            fadeOut: i === loopCount - 1 ? Math.min(2, clipDuration) : musicClip.fadeOut,
        });
    }

    return loopedClips;
}

/**
 * Validate music settings
 */
export function validateMusicSettings(settings: {
    volume: number;
    fadeIn: number;
    fadeOut: number;
    duckingAmount: number;
}): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (settings.volume < 0 || settings.volume > 100) {
        errors.push('Volume must be between 0 and 100');
    }

    if (settings.fadeIn < 0 || settings.fadeIn > 10) {
        errors.push('Fade in must be between 0 and 10 seconds');
    }

    if (settings.fadeOut < 0 || settings.fadeOut > 10) {
        errors.push('Fade out must be between 0 and 10 seconds');
    }

    if (settings.duckingAmount < 10 || settings.duckingAmount > 90) {
        errors.push('Ducking amount must be between 10% and 90%');
    }

    return { valid: errors.length === 0, errors };
}

/**
 * Calculate the actual volume level after ducking
 */
export function calculateDuckedVolume(
    originalVolume: number,
    duckingAmount: number
): number {
    // duckingAmount is a percentage (10-90) representing how much to reduce
    // Convert to a multiplier: 10% = 0.9, 50% = 0.5, 90% = 0.1
    const duckingMultiplier = 1 - (duckingAmount / 100);
    return originalVolume * duckingMultiplier;
}

/**
 * Format time for FFmpeg (seconds to HH:MM:SS.mmm)
 */
export function formatTimeForFFmpeg(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toFixed(3).padStart(6, '0')}`;
}

/**
 * Build FFmpeg audio filter for smooth ducking transitions
 */
export function buildDuckingFilter(
    audioClips: Array<{ startTime: number; duration: number }>,
    duckingAmount: number,
    transitionDuration: number = 0.5
): string {
    if (audioClips.length === 0) {
        return '';
    }

    const duckingMultiplier = 1 - (duckingAmount / 100);
    const filters: string[] = [];

    audioClips.forEach((clip) => {
        const duckStart = clip.startTime;
        const duckEnd = clip.startTime + clip.duration;

        // Create smooth volume transitions
        // Fade down before dialogue starts, fade back up when it ends
        filters.push(
            `volume=enable='between(t,${duckStart - transitionDuration},${duckStart})':` +
            `volume='1-(1-${duckingMultiplier})*(t-${duckStart - transitionDuration})/${transitionDuration}'`
        );

        filters.push(
            `volume=enable='between(t,${duckStart},${duckEnd})':volume=${duckingMultiplier}`
        );

        filters.push(
            `volume=enable='between(t,${duckEnd},${duckEnd + transitionDuration})':` +
            `volume='${duckingMultiplier}+(1-${duckingMultiplier})*(t-${duckEnd})/${transitionDuration}'`
        );
    });

    return filters.join(',');
}
