import React from 'react';
import { TimelineTrack as TimelineTrackType } from '../../types/timeline';
import { TimelineClip } from './TimelineClip';
import { useTimelineStore } from '../../stores/timelineStore';
import { useMediaStore } from '../../stores/mediaStore';
import { generateId } from '../../utils/helpers';

interface TimelineTrackProps {
    track: TimelineTrackType;
}

export const TimelineTrack: React.FC<TimelineTrackProps> = ({ track }) => {
    const { addClip, updateTrack, removeTrack, timeline } = useTimelineStore();
    const { selectedMediaId, mediaItems } = useMediaStore();
    const [isDraggingOver, setIsDraggingOver] = React.useState(false);
    const [showMenu, setShowMenu] = React.useState(false);
    const menuRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setShowMenu(false);
            }
        };

        if (showMenu) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [showMenu]);

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        if (track.locked) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        setIsDraggingOver(true);
    };

    const handleDragLeave = () => {
        setIsDraggingOver(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        if (track.locked) return;
        e.preventDefault();
        setIsDraggingOver(false);

        try {
            const data = e.dataTransfer.getData('mediaItem');
            if (!data) return;

            const mediaItem = JSON.parse(data);

            // Check if media type matches track type
            if (track.type === 'video' && mediaItem.type !== 'video' && mediaItem.type !== 'image' && mediaItem.type !== 'gif') {
                return;
            }
            if (track.type === 'audio' && mediaItem.type !== 'audio') {
                return;
            }

            // If track is empty, always start at 0
            let startTime = 0;
            if (track.clips.length > 0) {
                const rect = e.currentTarget.getBoundingClientRect();
                const dropX = e.clientX - rect.left;
                // Use proper pixel-to-time conversion with zoom
                const pixelsPerSecond = 50;
                startTime = Math.max(0, dropX / (pixelsPerSecond * timeline.zoom));
            }

            const newClip = {
                id: generateId(),
                mediaId: mediaItem.id,
                trackId: track.id,
                trackType: track.type,
                startTime,
                duration: mediaItem.duration,
                trimStart: 0,
                trimEnd: mediaItem.duration,
                audioEnabled: true,
                volume: 1,
                effects: [],
                textOverlays: [],
                pipOverlays: []
            };

            addClip(newClip);
        } catch (error) {
            console.error('Failed to add clip:', error);
        }
    };

    const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (track.locked || !selectedMediaId) return;

        const mediaItem = mediaItems.find(m => m.id === selectedMediaId);
        if (!mediaItem) return;

        // Check if media type matches track type
        if (track.type === 'video' && mediaItem.type !== 'video' && mediaItem.type !== 'image' && mediaItem.type !== 'gif') {
            return;
        }
        if (track.type === 'audio' && mediaItem.type !== 'audio') {
            return;
        }

        // If track is empty, always start at 0
        let startTime = 0;
        if (track.clips.length > 0) {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            // Use proper pixel-to-time conversion with zoom
            const pixelsPerSecond = 50;
            startTime = Math.max(0, clickX / (pixelsPerSecond * timeline.zoom));
        }

        const newClip = {
            id: generateId(),
            mediaId: selectedMediaId,
            trackId: track.id,
            trackType: track.type,
            startTime,
            duration: mediaItem.duration,
            trimStart: 0,
            trimEnd: mediaItem.duration,
            audioEnabled: true,
            volume: 1,
            effects: [],
            textOverlays: [],
            pipOverlays: []
        };

        addClip(newClip);
    };

    const handleToggleMute = (e: React.MouseEvent) => {
        e.stopPropagation();
        updateTrack(track.id, { muted: !track.muted });
    };

    const handleToggleLock = (e: React.MouseEvent) => {
        e.stopPropagation();
        updateTrack(track.id, { locked: !track.locked });
    };

    const handleDeleteTrack = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm(`Delete track "${track.name}"?`)) {
            removeTrack(track.id);
        }
        setShowMenu(false);
    };

    return (
        <div className="flex border-b border-gray-700">
            {/* Track Label */}
            <div className="w-40 bg-gray-800 border-r border-gray-700 p-2">
                <div className="flex items-center justify-between mb-1">
                    <div className="flex-1">
                        <h3 className="text-sm font-medium text-white">{track.name}</h3>
                        <span className="text-xs text-gray-400">{track.type}</span>
                    </div>
                    <div className="relative" ref={menuRef}>
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className="text-gray-400 hover:text-white p-1"
                            title="Track menu"
                        >
                            ⋮
                        </button>
                        {showMenu && (
                            <div className="absolute right-0 top-full mt-1 bg-gray-900 border border-gray-700 rounded shadow-lg z-10 w-32">
                                <button
                                    onClick={handleDeleteTrack}
                                    className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-gray-800"
                                >
                                    Delete Track
                                </button>
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex gap-1">
                    <button
                        onClick={handleToggleMute}
                        className={`px-2 py-1 text-xs rounded ${track.muted
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                        title={track.muted ? 'Unmute' : 'Mute'}
                    >
                        {track.muted ? '🔇' : '🔊'}
                    </button>
                    <button
                        onClick={handleToggleLock}
                        className={`px-2 py-1 text-xs rounded ${track.locked
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                        title={track.locked ? 'Unlock' : 'Lock'}
                    >
                        {track.locked ? '🔒' : '🔓'}
                    </button>
                </div>
            </div>

            {/* Track Content */}
            <div
                className={`timeline-track flex-1 relative bg-gray-900 transition-colors ${track.locked
                    ? 'cursor-not-allowed opacity-60'
                    : 'cursor-pointer'
                    } ${isDraggingOver ? 'bg-primary-900/30 ring-2 ring-primary-500' : ''}`}
                style={{ height: `${track.height}px` }}
                data-track-id={track.id}
                onClick={handleTrackClick}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                {track.clips.map(clip => (
                    <TimelineClip key={clip.id} clip={clip} />
                ))}
            </div>
        </div>
    );
};
