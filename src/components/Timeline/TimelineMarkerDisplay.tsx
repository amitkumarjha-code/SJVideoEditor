import React from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { timeToPixels } from '../../utils/timelineUtils';

const MARKER_COLORS: Record<string, string> = {
    red: '#ef4444',
    blue: '#3b82f6',
    green: '#10b981',
    yellow: '#eab308',
    purple: '#a855f7',
    orange: '#f97316',
};

export const TimelineMarkerDisplay: React.FC = () => {
    const { timeline, setCurrentTime } = useTimelineStore();

    const handleMarkerClick = (time: number) => {
        setCurrentTime(time);
    };

    const getColorHex = (color: string): string => {
        return MARKER_COLORS[color] || '#3b82f6';
    };

    return (
        <>
            {timeline.markers.map((marker) => {
                const left = timeToPixels(marker.time, timeline.zoom);

                return (
                    <div
                        key={marker.id}
                        className="absolute top-0 bottom-0 group cursor-pointer"
                        style={{ left: `${left}px` }}
                        onClick={() => handleMarkerClick(marker.time)}
                    >
                        {/* Marker Line */}
                        <div
                            className="absolute top-0 bottom-0 w-0.5 opacity-60 group-hover:opacity-100 transition-opacity"
                            style={{ backgroundColor: getColorHex(marker.color) }}
                        />

                        {/* Marker Flag */}
                        <div
                            className="absolute top-0 w-6 h-6 rounded-full -ml-3 opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all flex items-center justify-center shadow-lg"
                            style={{ backgroundColor: getColorHex(marker.color) }}
                            title={marker.label}
                        >
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z" clipRule="evenodd" />
                            </svg>
                        </div>

                        {/* Tooltip on Hover */}
                        <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-3 py-2 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                            <div className="font-semibold">{marker.label}</div>
                            {marker.comment && (
                                <div className="text-gray-400 mt-1 max-w-xs truncate">
                                    {marker.comment}
                                </div>
                            )}
                            <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45" />
                        </div>
                    </div>
                );
            })}
        </>
    );
};
