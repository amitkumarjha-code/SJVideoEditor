/**
 * Timeline Clip Context Menu
 * Right-click menu for timeline clip operations
 */

import React from 'react';
import './TimelineContextMenu.css';

export interface ContextMenuOption {
    label: string;
    icon?: React.ReactNode;
    action: () => void;
    disabled?: boolean;
    divider?: boolean;
}

interface TimelineContextMenuProps {
    x: number;
    y: number;
    options: ContextMenuOption[];
    onClose: () => void;
}

export const TimelineContextMenu: React.FC<TimelineContextMenuProps> = ({
    x,
    y,
    options,
    onClose
}) => {
    React.useEffect(() => {
        const handleClickOutside = () => onClose();
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        document.addEventListener('click', handleClickOutside);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('click', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [onClose]);

    return (
        <div
            className="timeline-context-menu"
            style={{
                position: 'fixed',
                left: `${x}px`,
                top: `${y}px`,
                zIndex: 10000
            }}
            onClick={(e) => e.stopPropagation()}
        >
            {options.map((option, index) => (
                <React.Fragment key={index}>
                    {option.divider && <div className="context-menu-divider" />}
                    <button
                        className={`context-menu-item ${option.disabled ? 'disabled' : ''}`}
                        onClick={() => {
                            if (!option.disabled) {
                                option.action();
                                onClose();
                            }
                        }}
                        disabled={option.disabled}
                    >
                        {option.icon && <span className="menu-icon">{option.icon}</span>}
                        <span className="menu-label">{option.label}</span>
                    </button>
                </React.Fragment>
            ))}
        </div>
    );
};
