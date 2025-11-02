import React, { useState } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { TimelineMarker, MarkerColor } from '../../types/marker';

interface MarkerPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

const MARKER_COLORS: { value: MarkerColor; label: string; hex: string }[] = [
    { value: 'red', label: 'Red', hex: '#ef4444' },
    { value: 'blue', label: 'Blue', hex: '#3b82f6' },
    { value: 'green', label: 'Green', hex: '#10b981' },
    { value: 'yellow', label: 'Yellow', hex: '#eab308' },
    { value: 'purple', label: 'Purple', hex: '#a855f7' },
    { value: 'orange', label: 'Orange', hex: '#f97316' },
];

export const MarkerPanel: React.FC<MarkerPanelProps> = ({ isOpen, onClose }) => {
    const { timeline, addMarker, removeMarker, setCurrentTime } = useTimelineStore();
    const [isAdding, setIsAdding] = useState(false);
    const [newMarker, setNewMarker] = useState({
        label: '',
        color: 'blue' as MarkerColor,
        comment: '',
    });

    if (!isOpen) return null;

    const handleAddMarker = () => {
        if (!newMarker.label.trim()) return;

        const marker: TimelineMarker = {
            id: `marker-${Date.now()}`,
            time: timeline.currentTime,
            label: newMarker.label,
            color: newMarker.color,
            comment: newMarker.comment || undefined,
            createdAt: Date.now(),
        };

        addMarker(marker);
        setNewMarker({ label: '', color: 'blue', comment: '' });
        setIsAdding(false);
    };

    const handleJumpToMarker = (time: number) => {
        setCurrentTime(time);
    };

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        const ms = Math.floor((seconds % 1) * 100);
        return `${mins}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
    };

    const getColorHex = (color: string): string => {
        return MARKER_COLORS.find(c => c.value === color)?.hex || '#3b82f6';
    };

    const sortedMarkers = [...timeline.markers].sort((a, b) => a.time - b.time);

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 w-full max-w-3xl max-h-[80vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-semibold text-white">Timeline Markers</h2>
                        <p className="text-sm text-gray-400 mt-1">
                            {timeline.markers.length} marker{timeline.markers.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Add Marker Button */}
                {!isAdding && (
                    <button
                        onClick={() => setIsAdding(true)}
                        className="mb-4 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Marker at {formatTime(timeline.currentTime)}
                    </button>
                )}

                {/* Add Marker Form */}
                {isAdding && (
                    <div className="mb-4 p-4 bg-gray-900 rounded-lg space-y-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Label *
                            </label>
                            <input
                                type="text"
                                value={newMarker.label}
                                onChange={(e) => setNewMarker({ ...newMarker, label: e.target.value })}
                                placeholder="Marker label..."
                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-primary-500 focus:outline-none"
                                autoFocus
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Color
                            </label>
                            <div className="flex gap-2">
                                {MARKER_COLORS.map((color) => (
                                    <button
                                        key={color.value}
                                        onClick={() => setNewMarker({ ...newMarker, color: color.value })}
                                        className={`w-8 h-8 rounded-full transition-all ${newMarker.color === color.value
                                            ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-900 scale-110'
                                            : 'hover:scale-105'
                                            }`}
                                        style={{ backgroundColor: color.hex }}
                                        title={color.label}
                                    />
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Comment (optional)
                            </label>
                            <textarea
                                value={newMarker.comment}
                                onChange={(e) => setNewMarker({ ...newMarker, comment: e.target.value })}
                                placeholder="Add a comment..."
                                rows={2}
                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-primary-500 focus:outline-none resize-none"
                            />
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={handleAddMarker}
                                disabled={!newMarker.label.trim()}
                                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Add Marker
                            </button>
                            <button
                                onClick={() => {
                                    setIsAdding(false);
                                    setNewMarker({ label: '', color: 'blue', comment: '' });
                                }}
                                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {/* Markers List */}
                <div className="flex-1 overflow-y-auto space-y-2">
                    {sortedMarkers.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            <p className="text-lg font-medium mb-2">No markers yet</p>
                            <p className="text-sm">Add markers to remember important moments on your timeline</p>
                        </div>
                    ) : (
                        sortedMarkers.map((marker) => (
                            <div
                                key={marker.id}
                                className="p-4 bg-gray-900 rounded-lg hover:bg-gray-850 transition-colors group"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-3 flex-1">
                                        {/* Color Indicator */}
                                        <div
                                            className="w-3 h-3 rounded-full mt-1 flex-shrink-0"
                                            style={{ backgroundColor: getColorHex(marker.color) }}
                                        />

                                        {/* Marker Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-medium text-white truncate">
                                                    {marker.label}
                                                </h3>
                                                <span className="text-sm text-gray-400 font-mono flex-shrink-0">
                                                    {formatTime(marker.time)}
                                                </span>
                                            </div>
                                            {marker.comment && (
                                                <p className="text-sm text-gray-400 line-clamp-2">
                                                    {marker.comment}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleJumpToMarker(marker.time)}
                                            className="px-3 py-1 bg-primary-600 hover:bg-primary-700 text-white rounded text-sm transition-colors"
                                            title="Jump to marker"
                                        >
                                            Go
                                        </button>
                                        <button
                                            onClick={() => removeMarker(marker.id)}
                                            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm transition-colors"
                                            title="Delete marker"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="mt-4 pt-4 border-t border-gray-700">
                    <div className="flex items-center justify-between text-sm text-gray-400">
                        <div className="flex items-center gap-4">
                            <span>💡 Tip: Markers help you navigate long timelines</span>
                        </div>
                        <button
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
