import React from 'react';

interface WatermarkLogoProps {
    size?: number;
    opacity?: number;
    position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    style?: 'light' | 'dark' | 'gradient';
}

export const WatermarkLogo: React.FC<WatermarkLogoProps> = ({
    size = 120,
    opacity = 0.7,
    position = 'bottom-right',
    style = 'gradient'
}) => {
    const positionStyles = {
        'top-left': { top: '20px', left: '20px' },
        'top-right': { top: '20px', right: '20px' },
        'bottom-left': { bottom: '20px', left: '20px' },
        'bottom-right': { bottom: '20px', right: '20px' }
    };

    const getGradientId = () => `tsunami-gradient-${Math.random().toString(36).substr(2, 9)}`;
    const gradientId = React.useMemo(() => getGradientId(), []);

    return (
        <div
            style={{
                position: 'absolute',
                ...positionStyles[position],
                opacity,
                pointerEvents: 'none',
                zIndex: 1000
            }}
        >
            <svg
                width={size}
                height={size * 0.8}
                viewBox="0 0 200 160"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <defs>
                    {style === 'gradient' && (
                        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#06b6d4" />
                            <stop offset="50%" stopColor="#3b82f6" />
                            <stop offset="100%" stopColor="#8b5cf6" />
                        </linearGradient>
                    )}
                </defs>

                {/* Wave/Tsunami Symbol */}
                <g>
                    {/* Large Wave */}
                    <path
                        d="M 20 80 Q 40 40, 60 80 T 100 80 Q 110 50, 120 80 T 160 80 Q 170 60, 180 80"
                        stroke={style === 'gradient' ? `url(#${gradientId})` : style === 'light' ? '#ffffff' : '#000000'}
                        strokeWidth="6"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    {/* Medium Wave */}
                    <path
                        d="M 20 95 Q 35 70, 50 95 T 80 95 Q 90 75, 100 95 T 130 95 Q 145 75, 160 95 T 180 95"
                        stroke={style === 'gradient' ? `url(#${gradientId})` : style === 'light' ? '#ffffff' : '#000000'}
                        strokeWidth="5"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.7"
                    />
                    {/* Small Wave */}
                    <path
                        d="M 20 110 Q 30 95, 40 110 T 60 110 Q 70 95, 80 110 T 100 110 Q 115 95, 130 110 T 160 110 Q 170 100, 180 110"
                        stroke={style === 'gradient' ? `url(#${gradientId})` : style === 'light' ? '#ffffff' : '#000000'}
                        strokeWidth="4"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.5"
                    />
                </g>

                {/* Text: theLittleTsunami */}
                <text
                    x="100"
                    y="140"
                    fontFamily="Arial, sans-serif"
                    fontSize="16"
                    fontWeight="700"
                    textAnchor="middle"
                    fill={style === 'gradient' ? `url(#${gradientId})` : style === 'light' ? '#ffffff' : '#000000'}
                >
                    theLittleTsunami
                </text>
            </svg>
        </div>
    );
};

/**
 * Generate watermark as data URL for embedding in videos
 */
export const generateWatermarkDataURL = (
    size: number = 120,
    style: 'light' | 'dark' | 'gradient' = 'gradient'
): Promise<string> => {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = size;
        canvas.height = size * 0.8;

        if (!ctx) {
            resolve('');
            return;
        }

        // Create SVG
        const svgString = `
            <svg width="${size}" height="${size * 0.8}" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:#06b6d4;stop-opacity:1" />
                        <stop offset="50%" style="stop-color:#3b82f6;stop-opacity:1" />
                        <stop offset="100%" style="stop-color:#8b5cf6;stop-opacity:1" />
                    </linearGradient>
                </defs>
                
                <path d="M 20 80 Q 40 40, 60 80 T 100 80 Q 110 50, 120 80 T 160 80 Q 170 60, 180 80"
                    stroke="${style === 'gradient' ? 'url(#grad1)' : style === 'light' ? '#ffffff' : '#000000'}"
                    stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
                
                <path d="M 20 95 Q 35 70, 50 95 T 80 95 Q 90 75, 100 95 T 130 95 Q 145 75, 160 95 T 180 95"
                    stroke="${style === 'gradient' ? 'url(#grad1)' : style === 'light' ? '#ffffff' : '#000000'}"
                    stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.7" />
                
                <path d="M 20 110 Q 30 95, 40 110 T 60 110 Q 70 95, 80 110 T 100 110 Q 115 95, 130 110 T 160 110 Q 170 100, 180 110"
                    stroke="${style === 'gradient' ? 'url(#grad1)' : style === 'light' ? '#ffffff' : '#000000'}"
                    stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.5" />
                
                <text x="100" y="140" font-family="Arial, sans-serif" font-size="16" font-weight="700"
                    text-anchor="middle" fill="${style === 'gradient' ? 'url(#grad1)' : style === 'light' ? '#ffffff' : '#000000'}">
                    theLittleTsunami
                </text>
            </svg>
        `;

        const img = new Image();
        const blob = new Blob([svgString], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);

        img.onload = () => {
            ctx.drawImage(img, 0, 0);
            const dataURL = canvas.toDataURL('image/png');
            URL.revokeObjectURL(url);
            resolve(dataURL);
        };

        img.src = url;
    });
};

/**
 * Watermark configuration for templates
 */
export interface WatermarkConfig {
    enabled: boolean;
    size: number;
    opacity: number;
    position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    style: 'light' | 'dark' | 'gradient';
}

export const DEFAULT_WATERMARK_CONFIG: WatermarkConfig = {
    enabled: true,
    size: 100,
    opacity: 0.6,
    position: 'bottom-right',
    style: 'gradient'
};
