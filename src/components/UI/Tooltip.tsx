import React, { useState, useRef, useEffect } from 'react';

interface TooltipProps {
    content: string;
    children: React.ReactElement;
    position?: 'top' | 'bottom' | 'left' | 'right';
    delay?: number;
}

export const Tooltip: React.FC<TooltipProps> = ({
    content,
    children,
    position = 'bottom',
    delay = 300
}) => {
    const [isVisible, setIsVisible] = useState(false);
    const [coords, setCoords] = useState({ x: 0, y: 0 });
    const timeoutRef = useRef<number>();
    const triggerRef = useRef<HTMLDivElement>(null);

    const showTooltip = () => {
        timeoutRef.current = window.setTimeout(() => {
            if (triggerRef.current) {
                const rect = triggerRef.current.getBoundingClientRect();
                setCoords({
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height / 2
                });
                setIsVisible(true);
            }
        }, delay);
    };

    const hideTooltip = () => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        setIsVisible(false);
    };

    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    const getPositionStyles = () => {
        const offset = 10;
        switch (position) {
            case 'top':
                return { left: `${coords.x}px`, bottom: `calc(100vh - ${coords.y}px + ${offset}px)` };
            case 'bottom':
                return { left: `${coords.x}px`, top: `${coords.y + offset}px` };
            case 'left':
                return { right: `calc(100vw - ${coords.x}px + ${offset}px)`, top: `${coords.y}px` };
            case 'right':
                return { left: `${coords.x + offset}px`, top: `${coords.y}px` };
        }
    };

    return (
        <>
            <div
                ref={triggerRef}
                onMouseEnter={showTooltip}
                onMouseLeave={hideTooltip}
                className="inline-block"
            >
                {children}
            </div>

            {isVisible && (
                <div
                    className="fixed z-50 pointer-events-none"
                    style={getPositionStyles()}
                >
                    <div className="relative -translate-x-1/2 -translate-y-1/2">
                        <div className="bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg shadow-lg border border-gray-700 whitespace-nowrap">
                            {content}
                            {/* Arrow */}
                            <div className={`absolute w-2 h-2 bg-gray-900 border-gray-700 transform rotate-45 ${position === 'top' ? 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 border-b border-r' :
                                    position === 'bottom' ? 'top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 border-t border-l' :
                                        position === 'left' ? 'right-0 top-1/2 -translate-y-1/2 translate-x-1/2 border-t border-r' :
                                            'left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 border-b border-l'
                                }`}></div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
