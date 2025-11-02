import { TimelineClip } from '../types/timeline';

export const pixelsToTime = (pixels: number, zoom: number, pixelsPerSecond: number = 50): number => {
    return pixels / (pixelsPerSecond * zoom);
};

export const timeToPixels = (time: number, zoom: number, pixelsPerSecond: number = 50): number => {
    return time * pixelsPerSecond * zoom;
};

export const getClipAtTime = (clips: TimelineClip[], time: number): TimelineClip | null => {
    return clips.find(clip =>
        time >= clip.startTime && time < clip.startTime + clip.duration
    ) || null;
};

export const checkClipOverlap = (
    clip1: { startTime: number; duration: number },
    clip2: { startTime: number; duration: number }
): boolean => {
    const end1 = clip1.startTime + clip1.duration;
    const end2 = clip2.startTime + clip2.duration;

    return !(end1 <= clip2.startTime || end2 <= clip1.startTime);
};

export const findGapForClip = (
    existingClips: TimelineClip[],
    clipDuration: number,
    preferredStart: number = 0
): number => {
    if (existingClips.length === 0) return preferredStart;

    const sortedClips = [...existingClips].sort((a, b) => a.startTime - b.startTime);

    // Try preferred start
    const proposedClip = { startTime: preferredStart, duration: clipDuration };
    const hasOverlap = sortedClips.some(clip => checkClipOverlap(clip, proposedClip));

    if (!hasOverlap) return preferredStart;

    // Find first gap that fits
    for (let i = 0; i < sortedClips.length - 1; i++) {
        const currentEnd = sortedClips[i].startTime + sortedClips[i].duration;
        const nextStart = sortedClips[i + 1].startTime;
        const gapDuration = nextStart - currentEnd;

        if (gapDuration >= clipDuration) {
            return currentEnd;
        }
    }

    // Place at the end
    const lastClip = sortedClips[sortedClips.length - 1];
    return lastClip.startTime + lastClip.duration;
};
