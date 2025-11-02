import React, { useState } from 'react';
import { TimelineMarker as TimelineMarkerType } from '../../types/marker';
import { useTimelineStore } from '../../stores/timelineStore';
import { timeToPixels } from '../../utils/timelineUtils';

interface TimelineMarkerProps {
    marker: TimelineMarkerType;
    pixelsPerSecond: number;
}

export const TimelineMarkerComponent: React.FC<TimelineMarkerProps> = ({ marker, pixelsPerSecond }) => {
    const { removeMarker, updateMarker, timeline } = useTimelineStore();
    const [showTooltip, setShowTooltip] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editLabel, setEditLabel] = useState(marker.label);
    const [editComment, setEditComment] = useState(marker.comment || '');

    const position = timeToPixels(marker.time, timeline.zoom, pixelsPerSecond);

    const colorMap: Record<string, string> = {
        red: '#ef4444',
        blue: '#3b82f6',
        green: '#10b981',
        yellow: '#f59e0b',
        purple: '#a855f7',
        orange: '#f97316'
    };

    const handleSave = () => {
        updateMarker(marker.id, {
            label: editLabel,
            comment: editComment
        });
        setIsEditing(false);
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        removeMarker(marker.id);
    };

    return (
        <>
            <div
                className="absolute top-0 z-30 cursor-pointer group"
                style={{ left: `${position}px` }}
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                onClick={() => setIsEditing(true)}
            >
                {/* Marker flag */}
                <div
                    className="relative"
                    style={{ color: colorMap[marker.color] || colorMap.red }}
                >
                    <svg className="w-5 h-8" fill="currentColor" viewBox="0 0 20 32">
                        <path d="M0 0 L0 32 L2 32 L2 10 L18 10 L18 2 L2 2 L2 0 Z" />
                    </svg>
                    <div className="absolute w-0.5 h-full bg-current opacity-50" style={{ left: '1px', top: '0' }}></div>
                </div>

                {/* Delete button on hover */}
                <button
                    onClick={handleDelete}
                    className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs"
                    title="Delete marker"
                >
                    ×
                </button>

                {/* Tooltip */}
                {showTooltip && !isEditing && (
                    <div className="absolute top-10 left-0 bg-gray-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap shadow-lg z-50">
                        <div className="font-semibold">{marker.label}</div>
                        {marker.comment && <div className="text-gray-300 mt-1">{marker.comment}</div>}
                    </div>
                )}
            </div>

            {/* Edit Dialog */}
            {isEditing && (
                <div
                    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
                    onClick={() => setIsEditing(false)}
                >
                    <div
                        className="bg-gray-800 rounded-lg p-6 w-96"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-lg font-semibold text-white mb-4">Edit Marker</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Label</label>
                                <input
                                    type="text"
                                    value={editLabel}
                                    onChange={(e) => setEditLabel(e.target.value)}
                                    className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-primary-500 focus:outline-none"
                                    autoFocus
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-300 mb-1">Comment (optional)</label>
                                <textarea
                                    value={editComment}
                                    onChange={(e) => setEditComment(e.target.value)}
                                    className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-primary-500 focus:outline-none resize-none"
                                    rows={3}
                                />
                            </div>

                            <div className="flex gap-2 justify-end">
                                <button
                                    onClick={() => setIsEditing(false)}
                                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded transition-colors"
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
