import React from 'react';
import { CaptionTrack, CaptionSegment } from '../../types/caption';

interface CaptionOverlayProps {
    currentTime: number;
    captionTracks: CaptionTrack[];
    videoWidth: number;
    videoHeight: number;
}

export const CaptionOverlay: React.FC<CaptionOverlayProps> = ({
    currentTime,
    captionTracks,
    videoWidth,
    videoHeight
}) => {
    // Get active caption segments at current time
    const activeSegments: Array<{ segment: CaptionSegment; track: CaptionTrack }> = [];

    for (const track of captionTracks) {
        if (!track.enabled) continue;

        const segment = track.segments.find(
            s => currentTime >= s.start && currentTime <= s.end
        );

        if (segment) {
            activeSegments.push({ segment, track });
        }
    }

    if (activeSegments.length === 0) return null;

    return (
        <div className="absolute inset-0 pointer-events-none z-20">
            {activeSegments.map(({ segment, track }, index) => {
                const style = track.style;

                // Calculate position based on style settings
                const verticalPositions = {
                    top: '10%',
                    center: '50%',
                    bottom: '90%'
                };

                const horizontalAlignments = {
                    left: 'flex-start',
                    center: 'center',
                    right: 'flex-end'
                };

                const containerStyle: React.CSSProperties = {
                    position: 'absolute',
                    top: verticalPositions[style.position.vertical],
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: `${style.maxWidth || 80}%`,
                    display: 'flex',
                    justifyContent: horizontalAlignments[style.position.horizontal],
                    zIndex: 20 + index
                };

                const textStyle: React.CSSProperties = {
                    fontFamily: style.fontFamily,
                    fontSize: `${style.fontSize}px`,
                    fontWeight: style.fontWeight,
                    color: style.color,
                    backgroundColor: style.backgroundColor,
                    padding: style.padding ? `${style.padding}px` : '8px 16px',
                    borderRadius: style.borderRadius ? `${style.borderRadius}px` : '4px',
                    textAlign: style.position.horizontal,
                    maxWidth: '100%',
                    wordWrap: 'break-word',
                    lineHeight: 1.4,
                    boxShadow: style.shadow ? '0 2px 8px rgba(0, 0, 0, 0.5)' : 'none',
                    WebkitTextStroke: style.outline
                        ? `${style.outline.width}px ${style.outline.color}`
                        : 'none'
                };

                return (
                    <div key={`${track.id}-${segment.id}`} style={containerStyle}>
                        <div style={textStyle}>
                            {segment.text}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
