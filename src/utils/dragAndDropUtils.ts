import { TimelineClip } from '../types/timeline';

/**
 * Snap time to grid
 */
export function snapToGrid(time: number, gridInterval: number = 0.5): number {
    return Math.round(time / gridInterval) * gridInterval;
}

/**
 * Find magnetic snap target for a clip
 * Returns the snapped time if within threshold, otherwise returns original time
 */
export function findMagneticSnapTarget(
    targetTime: number,
    clipDuration: number,
    otherClips: TimelineClip[],
    snapThreshold: number = 0.2
): number {
    let snappedTime = targetTime;
    let minDistance = snapThreshold;

    for (const otherClip of otherClips) {
        const otherStart = otherClip.startTime;
        const otherEnd = otherClip.startTime + otherClip.duration;
        const targetEnd = targetTime + clipDuration;

        // Snap our start to other clip's start
        const distanceToStart = Math.abs(targetTime - otherStart);
        if (distanceToStart < minDistance) {
            snappedTime = otherStart;
            minDistance = distanceToStart;
        }

        // Snap our start to other clip's end
        const distanceToEnd = Math.abs(targetTime - otherEnd);
        if (distanceToEnd < minDistance) {
            snappedTime = otherEnd;
            minDistance = distanceToEnd;
        }

        // Snap our end to other clip's start
        const distanceOurEndToStart = Math.abs(targetEnd - otherStart);
        if (distanceOurEndToStart < minDistance) {
            snappedTime = otherStart - clipDuration;
            minDistance = distanceOurEndToStart;
        }

        // Snap our end to other clip's end
        const distanceOurEndToEnd = Math.abs(targetEnd - otherEnd);
        if (distanceOurEndToEnd < minDistance) {
            snappedTime = otherEnd - clipDuration;
            minDistance = distanceOurEndToEnd;
        }
    }

    return snappedTime;
}

/**
 * Check if a clip position overlaps with existing clips
 */
export function checkClipCollision(
    startTime: number,
    duration: number,
    trackId: string,
    clipId: string,
    allClips: TimelineClip[]
): boolean {
    const endTime = startTime + duration;

    for (const otherClip of allClips) {
        if (otherClip.id === clipId || otherClip.trackId !== trackId) {
            continue;
        }

        const otherEnd = otherClip.startTime + otherClip.duration;

        // Check for overlap
        if (
            (startTime >= otherClip.startTime && startTime < otherEnd) ||
            (endTime > otherClip.startTime && endTime <= otherEnd) ||
            (startTime <= otherClip.startTime && endTime >= otherEnd)
        ) {
            return true;
        }
    }

    return false;
}

/**
 * Find the nearest non-overlapping position for a clip
 */
export function findNearestNonOverlappingPosition(
    startTime: number,
    duration: number,
    trackId: string,
    clipId: string,
    allClips: TimelineClip[]
): number {
    // If no collision, return original position
    if (!checkClipCollision(startTime, duration, trackId, clipId, allClips)) {
        return startTime;
    }

    // Find all clips on the same track
    const trackClips = allClips.filter(
        c => c.trackId === trackId && c.id !== clipId
    ).sort((a, b) => a.startTime - b.startTime);

    // Try to find a gap that fits the clip
    let testPosition = 0;

    for (const trackClip of trackClips) {
        if (testPosition + duration <= trackClip.startTime) {
            // Found a gap
            return testPosition;
        }
        testPosition = trackClip.startTime + trackClip.duration;
    }

    // No gap found, place at the end
    return testPosition;
}

/**
 * Get visual feedback class for drag state
 */
export function getDragFeedbackClass(isDragging: boolean, isOver: boolean): string {
    if (isDragging) {
        return 'opacity-80 shadow-2xl z-30';
    }
    if (isOver) {
        return 'ring-2 ring-primary-400';
    }
    return '';
}

/**
 * Calculate snap indicators for visual feedback
 */
export interface SnapIndicator {
    position: number; // time position
    type: 'start' | 'end';
    source: string; // clip id that provides the snap point
}

export function calculateSnapIndicators(
    targetTime: number,
    clipDuration: number,
    otherClips: TimelineClip[],
    snapThreshold: number = 0.2
): SnapIndicator[] {
    const indicators: SnapIndicator[] = [];
    const targetEnd = targetTime + clipDuration;

    for (const otherClip of otherClips) {
        const otherStart = otherClip.startTime;
        const otherEnd = otherClip.startTime + otherClip.duration;

        // Check if snapping to start
        if (Math.abs(targetTime - otherStart) < snapThreshold) {
            indicators.push({
                position: otherStart,
                type: 'start',
                source: otherClip.id
            });
        }

        // Check if snapping to end
        if (Math.abs(targetTime - otherEnd) < snapThreshold) {
            indicators.push({
                position: otherEnd,
                type: 'end',
                source: otherClip.id
            });
        }

        // Check if our end is snapping to start
        if (Math.abs(targetEnd - otherStart) < snapThreshold) {
            indicators.push({
                position: otherStart,
                type: 'start',
                source: otherClip.id
            });
        }

        // Check if our end is snapping to end
        if (Math.abs(targetEnd - otherEnd) < snapThreshold) {
            indicators.push({
                position: otherEnd,
                type: 'end',
                source: otherClip.id
            });
        }
    }

    return indicators;
}
