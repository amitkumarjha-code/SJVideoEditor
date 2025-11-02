import React, { useRef, useState } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { TimelineTrack } from './TimelineTrack';
import { TimelineMarkerComponent } from './TimelineMarker';
import { formatTime, generateId } from '../../utils/helpers';
import { timeToPixels } from '../../utils/timelineUtils';
import { TimelineMarker, MarkerColor } from '../../types/marker';

export const Timeline: React.FC = () => {
    const { timeline, setZoom, addMarker, setCurrentTime, addTrack } = useTimelineStore();
    const timelineRef = useRef<HTMLDivElement>(null);
    const [showMarkerDialog, setShowMarkerDialog] = useState(false);
    const [showAddTrackDialog, setShowAddTrackDialog] = useState(false);
    const [newMarkerLabel, setNewMarkerLabel] = useState('');
    const [newMarkerColor, setNewMarkerColor] = useState<MarkerColor>('blue');
    const [newMarkerComment, setNewMarkerComment] = useState('');
    const [newTrackType, setNewTrackType] = useState<'video' | 'audio'>('video');
    const [newTrackName, setNewTrackName] = useState('');

    const pixelsPerSecond = 50;
    const totalWidth = timeline.duration * pixelsPerSecond * timeline.zoom;

    // Generate time markers for ruler
    const timeRulerMarkers = [];
    const secondsInterval = timeline.zoom < 0.5 ? 10 : timeline.zoom < 1 ? 5 : 1;
    for (let i = 0; i <= Math.ceil(timeline.duration); i += secondsInterval) {
        const position = timeToPixels(i, timeline.zoom, pixelsPerSecond);
        timeRulerMarkers.push({ time: i, position });
    }

    const playheadPosition = timeToPixels(timeline.currentTime, timeline.zoom, pixelsPerSecond);

    const handleAddMarker = () => {
        if (!newMarkerLabel.trim()) return;

        const newMarker: TimelineMarker = {
            id: generateId(),
            time: timeline.currentTime,
            label: newMarkerLabel,
            color: newMarkerColor,
            comment: newMarkerComment || undefined,
            createdAt: Date.now()
        };

        addMarker(newMarker);
        setNewMarkerLabel('');
        setNewMarkerComment('');
        setShowMarkerDialog(false);
    };

    const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!timelineRef.current) return;

        const rect = timelineRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left + timelineRef.current.scrollLeft;
        const clickTime = (clickX / pixelsPerSecond) / timeline.zoom;

        setCurrentTime(Math.max(0, Math.min(timeline.duration, clickTime)));
    };

    const handleAddTrack = () => {
        if (!newTrackName.trim()) return;

        const newTrack = {
            id: generateId(),
            name: newTrackName,
            type: newTrackType,
            height: 80,
            muted: false,
            locked: false,
            clips: []
        };

        addTrack(newTrack);
        setNewTrackName('');
        setNewTrackType('video');
        setShowAddTrackDialog(false);
    };

    return (
        <div className="h-full flex flex-col bg-gray-900">
            {/* Timeline Header */}
            <div className="flex items-center justify-between p-2 bg-gray-800 border-b border-gray-700">
                <h2 className="text-lg font-semibold text-white">Timeline</h2>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setShowMarkerDialog(true)}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                        title="Add marker at current time"
                    >
                        + Marker
                    </button>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-400">Zoom:</span>
                        <input
                            type="range"
                            min="0.25"
                            max="4"
                            step="0.25"
                            value={timeline.zoom}
                            onChange={(e) => setZoom(parseFloat(e.target.value))}
                            className="w-24"
                        />
                        <span className="text-sm text-white w-8">{timeline.zoom}x</span>
                    </div>
                    <div className="text-sm text-white font-mono">
                        {formatTime(timeline.currentTime)} / {formatTime(timeline.duration)}
                    </div>
                </div>
            </div>

            {/* Ruler */}
            <div className="flex border-b border-gray-700">
                <div className="w-40 bg-gray-800 border-r border-gray-700"></div>
                <div
                    className="flex-1 relative bg-gray-800 h-8 overflow-x-auto cursor-pointer"
                    ref={timelineRef}
                    onClick={handleRulerClick}
                >
                    <div className="relative h-full" style={{ width: `${Math.max(totalWidth, 1000)}px` }}>
                        {timeRulerMarkers.map(({ time, position }) => (
                            <div
                                key={time}
                                className="absolute h-full border-l border-gray-600"
                                style={{ left: `${position}px` }}
                            >
                                <span className="absolute top-1 left-1 text-xs text-gray-400">
                                    {formatTime(time)}
                                </span>
                            </div>
                        ))}

                        {/* Timeline Markers */}
                        {timeline.markers.map((marker) => (
                            <TimelineMarkerComponent
                                key={marker.id}
                                marker={marker}
                                pixelsPerSecond={pixelsPerSecond}
                            />
                        ))}

                        {/* Playhead */}
                        <div
                            className="absolute top-0 w-0.5 h-full bg-red-500 z-20"
                            style={{ left: `${playheadPosition}px` }}
                        >
                            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full"></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tracks */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden relative">
                {timeline.tracks.map(track => (
                    <TimelineTrack key={track.id} track={track} />
                ))}

                {/* Playhead cursor extending through tracks */}
                <div
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 pointer-events-none z-30"
                    style={{ left: `${160 + playheadPosition}px` }}
                >
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-red-500 rounded-full"></div>
                </div>
            </div>

            {/* Add Track Button */}
            <div className="p-2 bg-gray-800 border-t border-gray-700">
                <button
                    className="text-sm text-gray-400 hover:text-white"
                    onClick={() => setShowAddTrackDialog(true)}
                >
                    + Add Track
                </button>
            </div>

            {/* Add Marker Dialog */}
            {showMarkerDialog && (
                <div
                    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
                    onClick={() => setShowMarkerDialog(false)}
                >
                    <div
                        className="bg-gray-800 rounded-lg p-6 w-96"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-lg font-semibold text-white mb-4">Add Marker</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Label</label>
                                <input
                                    type="text"
                                    value={newMarkerLabel}
                                    onChange={(e) => setNewMarkerLabel(e.target.value)}
                                    placeholder="Enter marker label"
                                    className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-primary-500 focus:outline-none"
                                    autoFocus
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Color</label>
                                <div className="flex gap-2">
                                    {(['red', 'blue', 'green', 'yellow', 'purple', 'orange'] as MarkerColor[]).map(color => (
                                        <button
                                            key={color}
                                            onClick={() => setNewMarkerColor(color)}
                                            className={`w-8 h-8 rounded-full transition-transform ${newMarkerColor === color ? 'ring-2 ring-white scale-110' : ''
                                                }`}
                                            style={{
                                                backgroundColor: {
                                                    red: '#ef4444',
                                                    blue: '#3b82f6',
                                                    green: '#10b981',
                                                    yellow: '#f59e0b',
                                                    purple: '#a855f7',
                                                    orange: '#f97316'
                                                }[color]
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Comment (optional)</label>
                                <textarea
                                    value={newMarkerComment}
                                    onChange={(e) => setNewMarkerComment(e.target.value)}
                                    placeholder="Add a comment or note..."
                                    className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-primary-500 focus:outline-none resize-none"
                                    rows={3}
                                />
                            </div>

                            <div className="text-sm text-gray-400">
                                Time: {formatTime(timeline.currentTime)}
                            </div>

                            <div className="flex gap-2 justify-end">
                                <button
                                    onClick={() => setShowMarkerDialog(false)}
                                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAddMarker}
                                    disabled={!newMarkerLabel.trim()}
                                    className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Add Marker
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Track Dialog */}
            {showAddTrackDialog && (
                <div
                    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
                    onClick={() => setShowAddTrackDialog(false)}
                >
                    <div
                        className="bg-gray-800 rounded-lg p-6 w-96"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-lg font-semibold text-white mb-4">Add Track</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Track Name</label>
                                <input
                                    type="text"
                                    value={newTrackName}
                                    onChange={(e) => setNewTrackName(e.target.value)}
                                    placeholder="Enter track name..."
                                    className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-primary-500 focus:outline-none"
                                    autoFocus
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Track Type</label>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setNewTrackType('video')}
                                        className={`flex-1 px-4 py-2 rounded transition-colors ${newTrackType === 'video'
                                            ? 'bg-primary-600 text-white'
                                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                            }`}
                                    >
                                        Video
                                    </button>
                                    <button
                                        onClick={() => setNewTrackType('audio')}
                                        className={`flex-1 px-4 py-2 rounded transition-colors ${newTrackType === 'audio'
                                            ? 'bg-primary-600 text-white'
                                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                            }`}
                                    >
                                        Audio
                                    </button>
                                </div>
                            </div>

                            <div className="flex gap-2 justify-end">
                                <button
                                    onClick={() => setShowAddTrackDialog(false)}
                                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAddTrack}
                                    disabled={!newTrackName.trim()}
                                    className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Add Track
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
