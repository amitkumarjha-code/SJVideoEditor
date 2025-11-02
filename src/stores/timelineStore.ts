import { create } from 'zustand';
import { Timeline, TimelineTrack, TimelineClip, FilterEffect } from '../types/timeline';
import { TimelineMarker } from '../types/marker';
import { CaptionTrack } from '../types/caption';
import { useProjectStore } from './projectStore';

interface TimelineStore {
    timeline: Timeline;
    selectedClipId: string | null;
    isPlaying: boolean;
    copiedClip: TimelineClip | null;

    // Actions
    addTrack: (track: TimelineTrack) => void;
    removeTrack: (trackId: string) => void;
    updateTrack: (trackId: string, updates: Partial<TimelineTrack>) => void;
    addClip: (clip: TimelineClip) => void;
    removeClip: (clipId: string) => void;
    updateClip: (clipId: string, updates: Partial<TimelineClip>) => void;
    moveClip: (clipId: string, newTrackId: string, newStartTime: number) => void;
    splitClip: (clipId: string, splitTime: number) => void;
    duplicateClip: (clipId: string) => void;
    copyClip: (clipId: string) => void;
    pasteClip: () => void;
    selectClip: (clipId: string | null) => void;
    setCurrentTime: (time: number) => void;
    setZoom: (zoom: number) => void;
    setPlaying: (isPlaying: boolean) => void;
    clearTimeline: () => void;
    restoreTimeline: (timeline: Timeline) => void;

    // Marker actions
    addMarker: (marker: TimelineMarker) => void;
    removeMarker: (markerId: string) => void;
    updateMarker: (markerId: string, updates: Partial<TimelineMarker>) => void;

    // Caption actions
    addCaptionTrack: (captionTrack: CaptionTrack) => void;
    removeCaptionTrack: (trackId: string) => void;
    updateCaptionTrack: (trackId: string, updates: Partial<CaptionTrack>) => void;
    toggleCaptionTrack: (trackId: string) => void;

    // Effect actions
    addEffect: (clipId: string, effect: FilterEffect) => void;
    removeEffect: (clipId: string, effectId: string) => void;
    updateEffect: (clipId: string, effectId: string, updates: Partial<FilterEffect>) => void;
    toggleEffect: (clipId: string, effectId: string) => void;
}

const initialTimeline: Timeline = {
    tracks: [
        { id: 'video-1', type: 'video', name: 'Video Track 1', clips: [], muted: false, locked: false, height: 80 },
        { id: 'audio-1', type: 'audio', name: 'Audio Track 1', clips: [], muted: false, locked: false, height: 60 },
        { id: 'music-1', type: 'audio', name: 'Background Music', clips: [], muted: false, locked: false, height: 60 },
        { id: 'text-1', type: 'text', name: 'Text Track 1', clips: [], muted: false, locked: false, height: 50 }
    ],
    duration: 0,
    currentTime: 0,
    zoom: 1,
    markers: [],
    captions: []
};

export const useTimelineStore = create<TimelineStore>((set) => ({
    timeline: initialTimeline,
    selectedClipId: null,
    isPlaying: false,
    copiedClip: null,

    addTrack: (track) =>
        set((state) => ({
            timeline: {
                ...state.timeline,
                tracks: [...state.timeline.tracks, track]
            }
        })),

    removeTrack: (trackId) =>
        set((state) => ({
            timeline: {
                ...state.timeline,
                tracks: state.timeline.tracks.filter(t => t.id !== trackId)
            }
        })),

    updateTrack: (trackId, updates) =>
        set((state) => ({
            timeline: {
                ...state.timeline,
                tracks: state.timeline.tracks.map(track =>
                    track.id === trackId
                        ? { ...track, ...updates }
                        : track
                )
            }
        })),

    addClip: (clip) =>
        set((state) => {
            useProjectStore.getState().setDirty(true);
            return {
                timeline: {
                    ...state.timeline,
                    tracks: state.timeline.tracks.map(track =>
                        track.id === clip.trackId
                            ? { ...track, clips: [...track.clips, clip] }
                            : track
                    ),
                    duration: Math.max(state.timeline.duration, clip.startTime + clip.duration)
                }
            };
        }),

    removeClip: (clipId) =>
        set((state) => {
            useProjectStore.getState().setDirty(true);
            return {
                timeline: {
                    ...state.timeline,
                    tracks: state.timeline.tracks.map(track => ({
                        ...track,
                        clips: track.clips.filter(c => c.id !== clipId)
                    }))
                },
                selectedClipId: state.selectedClipId === clipId ? null : state.selectedClipId
            };
        }),

    updateClip: (clipId, updates) =>
        set((state) => {
            useProjectStore.getState().setDirty(true);
            return {
                timeline: {
                    ...state.timeline,
                    tracks: state.timeline.tracks.map(track => ({
                        ...track,
                        clips: track.clips.map(clip =>
                            clip.id === clipId ? { ...clip, ...updates } : clip
                        )
                    }))
                }
            };
        }),

    moveClip: (clipId, newTrackId, newStartTime) =>
        set((state) => {
            let clipToMove: TimelineClip | null = null;

            const tracksWithoutClip = state.timeline.tracks.map(track => ({
                ...track,
                clips: track.clips.filter(clip => {
                    if (clip.id === clipId) {
                        clipToMove = clip;
                        return false;
                    }
                    return true;
                })
            }));

            if (!clipToMove) return state;

            const updatedClip: TimelineClip = Object.assign({}, clipToMove, {
                trackId: newTrackId,
                startTime: newStartTime
            });

            return {
                timeline: {
                    ...state.timeline,
                    tracks: tracksWithoutClip.map(track =>
                        track.id === newTrackId
                            ? { ...track, clips: [...track.clips, updatedClip] }
                            : track
                    )
                }
            };
        }),

    splitClip: (clipId, splitTime) =>
        set((state) => {
            let clipToSplit: TimelineClip | null = null;
            let trackId = '';

            // Find the clip to split
            for (const track of state.timeline.tracks) {
                const clip = track.clips.find(c => c.id === clipId);
                if (clip) {
                    clipToSplit = clip;
                    trackId = track.id;
                    break;
                }
            }

            if (!clipToSplit) return state;

            // Calculate split position relative to clip start
            const relativeTime = splitTime - clipToSplit.startTime;

            // Validate split time
            if (relativeTime <= 0 || relativeTime >= clipToSplit.duration) {
                return state;
            }

            // Create two new clips
            const firstClip: TimelineClip = {
                ...clipToSplit,
                id: `${clipToSplit.id}-1`,
                duration: relativeTime,
                trimEnd: clipToSplit.trimStart + relativeTime,
                fadeOut: undefined, // Remove fade out from first clip
            };

            const secondClip: TimelineClip = {
                ...clipToSplit,
                id: `${clipToSplit.id}-2`,
                startTime: splitTime,
                duration: clipToSplit.duration - relativeTime,
                trimStart: clipToSplit.trimStart + relativeTime,
                fadeIn: undefined, // Remove fade in from second clip
            };

            return {
                timeline: {
                    ...state.timeline,
                    tracks: state.timeline.tracks.map(track =>
                        track.id === trackId
                            ? {
                                ...track,
                                clips: [
                                    ...track.clips.filter(c => c.id !== clipId),
                                    firstClip,
                                    secondClip
                                ]
                            }
                            : track
                    )
                },
                selectedClipId: secondClip.id
            };
        }),

    duplicateClip: (clipId) =>
        set((state) => {
            let clipToDuplicate: TimelineClip | null = null;
            let trackId = '';

            // Find the clip to duplicate
            for (const track of state.timeline.tracks) {
                const clip = track.clips.find(c => c.id === clipId);
                if (clip) {
                    clipToDuplicate = clip;
                    trackId = track.id;
                    break;
                }
            }

            if (!clipToDuplicate) return state;

            // Create new clip right after the original
            const newClip: TimelineClip = {
                ...clipToDuplicate,
                id: `${clipToDuplicate.id}-copy-${Date.now()}`,
                startTime: clipToDuplicate.startTime + clipToDuplicate.duration
            };

            return {
                timeline: {
                    ...state.timeline,
                    tracks: state.timeline.tracks.map(track =>
                        track.id === trackId
                            ? { ...track, clips: [...track.clips, newClip] }
                            : track
                    ),
                    duration: Math.max(state.timeline.duration, newClip.startTime + newClip.duration)
                },
                selectedClipId: newClip.id
            };
        }),

    copyClip: (clipId) =>
        set((state) => {
            let clipToCopy: TimelineClip | null = null;

            // Find the clip to copy
            for (const track of state.timeline.tracks) {
                const clip = track.clips.find(c => c.id === clipId);
                if (clip) {
                    clipToCopy = clip;
                    break;
                }
            }

            return { copiedClip: clipToCopy };
        }),

    pasteClip: () =>
        set((state) => {
            if (!state.copiedClip) return state;

            // Find the track that matches the copied clip's track type
            let targetTrack = state.timeline.tracks.find(
                t => t.type === state.copiedClip!.trackType
            );

            if (!targetTrack) return state;

            // Create new clip at current time
            const newClip: TimelineClip = {
                ...state.copiedClip,
                id: `${state.copiedClip.id}-paste-${Date.now()}`,
                trackId: targetTrack.id,
                startTime: state.timeline.currentTime
            };

            return {
                timeline: {
                    ...state.timeline,
                    tracks: state.timeline.tracks.map(track =>
                        track.id === targetTrack!.id
                            ? { ...track, clips: [...track.clips, newClip] }
                            : track
                    ),
                    duration: Math.max(state.timeline.duration, newClip.startTime + newClip.duration)
                },
                selectedClipId: newClip.id
            };
        }),

    selectClip: (clipId) =>
        set({ selectedClipId: clipId }),

    setCurrentTime: (time) =>
        set((state) => ({
            timeline: { ...state.timeline, currentTime: time }
        })),

    setZoom: (zoom) =>
        set((state) => ({
            timeline: { ...state.timeline, zoom }
        })),

    setPlaying: (isPlaying) =>
        set({ isPlaying }),

    clearTimeline: () =>
        set({ timeline: initialTimeline, selectedClipId: null, isPlaying: false }),

    restoreTimeline: (timeline) =>
        set({ timeline, selectedClipId: null, isPlaying: false }),

    // Marker actions
    addMarker: (marker) =>
        set((state) => {
            useProjectStore.getState().setDirty(true);
            return {
                timeline: {
                    ...state.timeline,
                    markers: [...state.timeline.markers, marker]
                }
            };
        }),

    removeMarker: (markerId) =>
        set((state) => {
            useProjectStore.getState().setDirty(true);
            return {
                timeline: {
                    ...state.timeline,
                    markers: state.timeline.markers.filter(m => m.id !== markerId)
                }
            };
        }),

    updateMarker: (markerId, updates) =>
        set((state) => {
            useProjectStore.getState().setDirty(true);
            return {
                timeline: {
                    ...state.timeline,
                    markers: state.timeline.markers.map(m =>
                        m.id === markerId ? { ...m, ...updates } : m
                    )
                }
            };
        }),

    // Caption actions
    addCaptionTrack: (captionTrack) =>
        set((state) => {
            useProjectStore.getState().setDirty(true);
            return {
                timeline: {
                    ...state.timeline,
                    captions: [...state.timeline.captions, captionTrack]
                }
            };
        }),

    removeCaptionTrack: (trackId) =>
        set((state) => {
            useProjectStore.getState().setDirty(true);
            return {
                timeline: {
                    ...state.timeline,
                    captions: state.timeline.captions.filter(c => c.id !== trackId)
                }
            };
        }),

    updateCaptionTrack: (trackId, updates) =>
        set((state) => {
            useProjectStore.getState().setDirty(true);
            return {
                timeline: {
                    ...state.timeline,
                    captions: state.timeline.captions.map(c =>
                        c.id === trackId ? { ...c, ...updates } : c
                    )
                }
            };
        }),

    toggleCaptionTrack: (trackId) =>
        set((state) => {
            useProjectStore.getState().setDirty(true);
            return {
                timeline: {
                    ...state.timeline,
                    captions: state.timeline.captions.map(c =>
                        c.id === trackId ? { ...c, enabled: !c.enabled } : c
                    )
                }
            };
        }),

    // Effect actions
    addEffect: (clipId, effect) =>
        set((state) => ({
            timeline: {
                ...state.timeline,
                tracks: state.timeline.tracks.map(track => ({
                    ...track,
                    clips: track.clips.map(clip =>
                        clip.id === clipId
                            ? { ...clip, effects: [...clip.effects, effect as FilterEffect] }
                            : clip
                    )
                }))
            }
        })),

    removeEffect: (clipId, effectId) =>
        set((state) => ({
            timeline: {
                ...state.timeline,
                tracks: state.timeline.tracks.map(track => ({
                    ...track,
                    clips: track.clips.map(clip =>
                        clip.id === clipId
                            ? { ...clip, effects: clip.effects.filter(e => !('id' in e) || e.id !== effectId) }
                            : clip
                    )
                }))
            }
        })),

    updateEffect: (clipId, effectId, updates) =>
        set((state) => ({
            timeline: {
                ...state.timeline,
                tracks: state.timeline.tracks.map(track => ({
                    ...track,
                    clips: track.clips.map(clip =>
                        clip.id === clipId
                            ? {
                                ...clip,
                                effects: clip.effects.map(e =>
                                    'id' in e && e.id === effectId
                                        ? { ...e, ...updates }
                                        : e
                                )
                            }
                            : clip
                    )
                }))
            }
        })),

    toggleEffect: (clipId, effectId) =>
        set((state) => ({
            timeline: {
                ...state.timeline,
                tracks: state.timeline.tracks.map(track => ({
                    ...track,
                    clips: track.clips.map(clip =>
                        clip.id === clipId
                            ? {
                                ...clip,
                                effects: clip.effects.map(e =>
                                    'id' in e && e.id === effectId
                                        ? { ...e, enabled: !e.enabled }
                                        : e
                                )
                            }
                            : clip
                    )
                }))
            }
        }))
}));
