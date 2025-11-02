import React from 'react';
import { timeToPixels } from '../../utils/timelineUtils';

interface SnapIndicatorProps {
    time: number;
    zoom: number;
    type: 'grid' | 'magnetic';
}

export const SnapIndicator: React.FC<SnapIndicatorProps> = ({ time, zoom, type }) => {
    const position = timeToPixels(time, zoom);

    return (
        <div
            className="absolute top-0 bottom-0 w-0.5 pointer-events-none z-40 animate-pulse"
            style={{
                left: `${position}px`,
                backgroundColor: type === 'grid' ? '#fbbf24' : '#10b981',
                boxShadow: type === 'grid'
                    ? '0 0 8px rgba(251, 191, 36, 0.6)'
                    : '0 0 8px rgba(16, 185, 129, 0.6)'
            }}
        >
            {/* Top indicator */}
            <div
                className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
                style={{
                    backgroundColor: type === 'grid' ? '#fbbf24' : '#10b981'
                }}
            />
            {/* Bottom indicator */}
            <div
                className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 w-2 h-2 rounded-full"
                style={{
                    backgroundColor: type === 'grid' ? '#fbbf24' : '#10b981'
                }}
            />
        </div>
    );
};
