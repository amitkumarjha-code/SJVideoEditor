import React, { useRef, useState } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { useMediaStore } from '../../stores/mediaStore';
import { TimelineClip as TimelineClipType } from '../../types/timeline';
import { timeToPixels, pixelsToTime } from '../../utils/timelineUtils';
import { snapToGrid, findMagneticSnapTarget } from '../../utils/dragAndDropUtils';
import { AudioWaveform } from './AudioWaveform';

interface TimelineClipProps {
    clip: TimelineClipType;
}

export const TimelineClip: React.FC<TimelineClipProps> = ({ clip }) => {
    const { selectClip, selectedClipId, updateClip, removeClip, splitClip, duplicateClip, copyClip, timeline } = useTimelineStore();
    const { mediaItems } = useMediaStore();
    const { timeline: timelineData } = useTimelineStore();
    const clipRef = useRef<HTMLDivElement>(null);
    const [, setIsResizing] = useState<'left' | 'right' | null>(null);
    const [showContextMenu, setShowContextMenu] = useState(false);
    const [contextMenuPos, setContextMenuPos] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);

    const mediaItem = mediaItems.find(m => m.id === clip.mediaId);
    const isSelected = selectedClipId === clip.id;

    const width = timeToPixels(clip.duration, timeline.zoom);
    const left = timeToPixels(clip.startTime, timeline.zoom);

    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        selectClip(clip.id);
        setContextMenuPos({ x: e.clientX, y: e.clientY });
        setShowContextMenu(true);
    };

    const handleTrimStart = (e: React.MouseEvent, side: 'left' | 'right') => {
        e.stopPropagation();
        setIsResizing(side);
        selectClip(clip.id);

        const startX = e.clientX;
        const originalWidth = width;
        const originalLeft = left;
        const originalDuration = clip.duration;
        const originalStartTime = clip.startTime;

        const handleMouseMove = (moveEvent: MouseEvent) => {
            const deltaX = moveEvent.clientX - startX;

            if (side === 'left') {
                // Trimming from the start
                const newLeft = Math.max(0, originalLeft + deltaX);
                const newStartTime = pixelsToTime(newLeft, timeline.zoom);
                const timeDiff = newStartTime - originalStartTime;
                const newDuration = Math.max(0.1, originalDuration - timeDiff);
                const newTrimStart = clip.trimStart + timeDiff;

                if (newDuration > 0.1 && newTrimStart >= 0) {
                    updateClip(clip.id, {
                        startTime: newStartTime,
                        duration: newDuration,
                        trimStart: newTrimStart
                    });
                }
            } else {
                // Trimming from the end
                const newWidth = Math.max(20, originalWidth + deltaX);
                const newDuration = pixelsToTime(newWidth, timeline.zoom);

                if (newDuration > 0.1) {
                    updateClip(clip.id, {
                        duration: newDuration,
                        trimEnd: clip.trimStart + newDuration
                    });
                }
            }
        };

        const handleMouseUp = () => {
            setIsResizing(null);
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    const handleClipDragStart = (e: React.MouseEvent) => {
        // Don't start drag if clicking on trim handles or buttons
        if ((e.target as HTMLElement).closest('.trim-handle, button')) {
            return;
        }

        e.stopPropagation();
        selectClip(clip.id);
        setIsDragging(true);

        const startX = e.clientX;
        const startY = e.clientY;
        const originalLeft = left;
        const originalStartTime = clip.startTime;
        const trackElement = clipRef.current?.closest('.timeline-track');
        const trackRect = trackElement?.getBoundingClientRect();

        const handleMouseMove = (moveEvent: MouseEvent) => {
            const deltaX = moveEvent.clientX - startX;
            const deltaY = moveEvent.clientY - startY;

            // Calculate new position with snapping
            const newLeft = Math.max(0, originalLeft + deltaX);
            let newStartTime = pixelsToTime(newLeft, timeline.zoom);

            // Apply grid snapping
            newStartTime = snapToGrid(newStartTime, 0.5);

            // Apply magnetic snapping to other clips
            const otherClips = timeline.tracks.flatMap(t => t.clips).filter(c => c.id !== clip.id);
            newStartTime = findMagneticSnapTarget(newStartTime, clip.duration, otherClips, 0.2);

            // Check if we're dragging over a different track
            if (trackRect && Math.abs(deltaY) > 20) {
                const allTracks = Array.from(document.querySelectorAll('.timeline-track'));
                const draggedOverTrack = allTracks.find(track => {
                    const rect = track.getBoundingClientRect();
                    return moveEvent.clientY >= rect.top && moveEvent.clientY <= rect.bottom;
                });

                if (draggedOverTrack) {
                    const newTrackId = draggedOverTrack.getAttribute('data-track-id');
                    if (newTrackId && newTrackId !== clip.trackId) {
                        // Check if track type is compatible
                        const newTrack = timeline.tracks.find(t => t.id === newTrackId);
                        const canMove =
                            (newTrack?.type === 'video' && clip.trackType === 'video') ||
                            (newTrack?.type === 'audio' && clip.trackType === 'audio') ||
                            (newTrack?.type === 'text' && clip.trackType === 'text');

                        if (canMove && !newTrack?.locked) {
                            // Visual feedback could be added here
                        }
                    }
                }
            }

            // Update clip position (just time for now, track change happens on drop)
            if (newStartTime !== originalStartTime && newStartTime >= 0) {
                updateClip(clip.id, { startTime: newStartTime });
            }
        };

        const handleMouseUp = (upEvent: MouseEvent) => {
            setIsDragging(false);

            // Check if we should move to a different track
            const deltaY = upEvent.clientY - startY;
            if (Math.abs(deltaY) > 20) {
                const allTracks = Array.from(document.querySelectorAll('.timeline-track'));
                const targetTrack = allTracks.find(track => {
                    const rect = track.getBoundingClientRect();
                    return upEvent.clientY >= rect.top && upEvent.clientY <= rect.bottom;
                });

                if (targetTrack) {
                    const newTrackId = targetTrack.getAttribute('data-track-id');
                    if (newTrackId && newTrackId !== clip.trackId) {
                        const newTrack = timeline.tracks.find(t => t.id === newTrackId);
                        const canMove =
                            (newTrack?.type === 'video' && clip.trackType === 'video') ||
                            (newTrack?.type === 'audio' && clip.trackType === 'audio') ||
                            (newTrack?.type === 'text' && clip.trackType === 'text');

                        if (canMove && !newTrack?.locked) {
                            // Move clip to new track
                            updateClip(clip.id, { trackId: newTrackId });
                        }
                    }
                }
            }

            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    return (
        <>
            <div
                ref={clipRef}
                onClick={() => selectClip(clip.id)}
                onMouseDown={handleClipDragStart}
                onContextMenu={handleContextMenu}
                className={`
        absolute h-full rounded select-none group transition-shadow
        ${isDragging ? 'cursor-grabbing shadow-2xl opacity-80 z-30' : 'cursor-grab'}
        ${isSelected ? 'ring-2 ring-primary-500 z-10' : 'hover:ring-1 hover:ring-gray-400'}
      `}
                style={{
                    left: `${left}px`,
                    width: `${width}px`,
                    backgroundColor: clip.trackType === 'video' ? '#3b82f6' : clip.trackType === 'audio' ? '#10b981' : '#f59e0b'
                }}
            >
                {/* Left Trim Handle */}
                {isSelected && (
                    <div
                        onMouseDown={(e) => handleTrimStart(e, 'left')}
                        className="trim-handle absolute left-0 top-0 w-2 h-full bg-white bg-opacity-0 hover:bg-opacity-30 cursor-ew-resize z-20 flex items-center"
                        style={{ marginLeft: '-2px' }}
                    >
                        <div className="w-1 h-8 bg-white rounded-full mx-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                )}

                {/* Clip Content */}
                <div className="flex items-center h-full px-2 text-white text-xs font-medium overflow-hidden pointer-events-none">
                    <span className="truncate">{mediaItem?.name || 'Unknown'}</span>
                </div>

                {/* Fade In Overlay */}
                {clip.fadeIn && clip.fadeIn > 0 && (
                    <div
                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-black/60 to-transparent pointer-events-none"
                        style={{ width: `${timeToPixels(clip.fadeIn, timeline.zoom)}px` }}
                    >
                        <div className="absolute bottom-1 left-1 text-[9px] text-white/80 font-semibold">
                            FADE IN
                        </div>
                    </div>
                )}

                {/* Fade Out Overlay */}
                {clip.fadeOut && clip.fadeOut > 0 && (
                    <div
                        className="absolute top-0 right-0 h-full bg-gradient-to-l from-black/60 to-transparent pointer-events-none"
                        style={{ width: `${timeToPixels(clip.fadeOut, timeline.zoom)}px` }}
                    >
                        <div className="absolute bottom-1 right-1 text-[9px] text-white/80 font-semibold">
                            FADE OUT
                        </div>
                    </div>
                )}

                {/* Audio Waveform */}
                {(clip.trackType === 'audio' || (clip.trackType === 'video' && mediaItem?.metadata.hasAudio)) && mediaItem?.blob && width > 50 && (
                    <AudioWaveform
                        audioBlob={mediaItem.blob}
                        width={Math.floor(width)}
                        height={60}
                        color={clip.trackType === 'audio' ? '#10b981' : '#3b82f6'}
                        preGeneratedWaveform={mediaItem.waveform}
                    />
                )}

                {/* Right Trim Handle */}
                {isSelected && (
                    <div
                        onMouseDown={(e) => handleTrimStart(e, 'right')}
                        className="trim-handle absolute right-0 top-0 w-2 h-full bg-white bg-opacity-0 hover:bg-opacity-30 cursor-ew-resize z-20 flex items-center"
                        style={{ marginRight: '-2px' }}
                    >
                        <div className="w-1 h-8 bg-white rounded-full mx-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                )}

                {/* Delete button */}
                {isSelected && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            removeClip(clip.id);
                        }}
                        className="absolute top-1 right-1 bg-red-500 text-white p-0.5 rounded hover:bg-red-600 z-20"
                    >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}

                {/* Trim indicators */}
                {isSelected && (clip.trimStart > 0 || clip.trimEnd < mediaItem?.duration!) && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-yellow-400" />
                )}

                {/* Transition indicator */}
                {clip.transition && (
                    <div className="absolute bottom-0 left-0 px-1.5 py-0.5 bg-purple-600 text-white text-[10px] font-medium rounded-tr z-10">
                        {clip.transition.type} ({clip.transition.duration}s)
                    </div>
                )}
            </div>

            {/* Context Menu */}
            {showContextMenu && (
                <>
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowContextMenu(false)}
                    />
                    <div
                        className="fixed bg-gray-800 rounded-lg shadow-xl border border-gray-700 py-1 z-50 min-w-[160px]"
                        style={{ left: `${contextMenuPos.x}px`, top: `${contextMenuPos.y}px` }}
                    >
                        <button
                            onClick={() => {
                                copyClip(clip.id);
                                setShowContextMenu(false);
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-white hover:bg-gray-700 flex items-center gap-2"
                        >
                            <span>📋</span> Copy
                        </button>
                        <button
                            onClick={() => {
                                duplicateClip(clip.id);
                                setShowContextMenu(false);
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-white hover:bg-gray-700 flex items-center gap-2"
                        >
                            <span>📄</span> Duplicate
                        </button>
                        <button
                            onClick={() => {
                                splitClip(clip.id, timelineData.currentTime);
                                setShowContextMenu(false);
                            }}
                            disabled={timelineData.currentTime <= clip.startTime || timelineData.currentTime >= clip.startTime + clip.duration}
                            className="w-full text-left px-4 py-2 text-sm text-white hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            <span>✂️</span> Split at Playhead
                        </button>
                        <hr className="border-gray-700 my-1" />
                        <button
                            onClick={() => {
                                removeClip(clip.id);
                                setShowContextMenu(false);
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 flex items-center gap-2"
                        >
                            <span>🗑️</span> Delete
                        </button>
                    </div>
                </>
            )}
        </>
    );
};
