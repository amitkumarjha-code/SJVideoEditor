import React from 'react';

interface KeyboardShortcutsHelpProps {
    isOpen: boolean;
    onClose: () => void;
}

interface ShortcutSection {
    title: string;
    shortcuts: {
        keys: string[];
        description: string;
    }[];
}

const SHORTCUTS: ShortcutSection[] = [
    {
        title: 'Playback',
        shortcuts: [
            { keys: ['Space'], description: 'Play / Pause' },
            { keys: ['J'], description: 'Play backward' },
            { keys: ['K'], description: 'Pause' },
            { keys: ['L'], description: 'Play forward' },
            { keys: ['←'], description: 'Previous frame' },
            { keys: ['→'], description: 'Next frame' },
            { keys: ['Home'], description: 'Jump to start' },
            { keys: ['End'], description: 'Jump to end' },
        ]
    },
    {
        title: 'Editing',
        shortcuts: [
            { keys: ['Cmd/Ctrl', 'Z'], description: 'Undo' },
            { keys: ['Cmd/Ctrl', 'Shift', 'Z'], description: 'Redo' },
            { keys: ['Cmd/Ctrl', 'C'], description: 'Copy clip' },
            { keys: ['Cmd/Ctrl', 'V'], description: 'Paste clip' },
            { keys: ['Cmd/Ctrl', 'D'], description: 'Duplicate clip' },
            { keys: ['Delete'], description: 'Delete selected clip' },
            { keys: ['S'], description: 'Split clip at playhead' },
        ]
    },
    {
        title: 'Timeline',
        shortcuts: [
            { keys: ['Cmd/Ctrl', '+'], description: 'Zoom in timeline' },
            { keys: ['Cmd/Ctrl', '-'], description: 'Zoom out timeline' },
            { keys: ['M'], description: 'Add marker at playhead' },
            { keys: ['I'], description: 'Set in point' },
            { keys: ['O'], description: 'Set out point' },
        ]
    },
    {
        title: 'View',
        shortcuts: [
            { keys: ['?'], description: 'Show keyboard shortcuts' },
            { keys: ['Esc'], description: 'Close dialogs' },
            { keys: ['F'], description: 'Toggle fullscreen' },
        ]
    }
];

export const KeyboardShortcutsHelp: React.FC<KeyboardShortcutsHelpProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">Keyboard Shortcuts</h2>
                            <p className="text-sm text-gray-400">Speed up your workflow with these shortcuts</p>
                        </div>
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

                {/* Body */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {SHORTCUTS.map((section, sectionIndex) => (
                            <div key={sectionIndex}>
                                <h3 className="text-lg font-semibold text-primary-400 mb-4 flex items-center gap-2">
                                    <span className="w-1 h-6 bg-primary-500 rounded"></span>
                                    {section.title}
                                </h3>
                                <div className="space-y-3">
                                    {section.shortcuts.map((shortcut, shortcutIndex) => (
                                        <div
                                            key={shortcutIndex}
                                            className="flex items-center justify-between p-3 bg-gray-900 rounded-lg hover:bg-gray-850 transition-colors"
                                        >
                                            <span className="text-sm text-gray-300">
                                                {shortcut.description}
                                            </span>
                                            <div className="flex gap-1">
                                                {shortcut.keys.map((key, keyIndex) => (
                                                    <React.Fragment key={keyIndex}>
                                                        <kbd className="px-2 py-1 text-xs font-semibold text-white bg-gray-700 border border-gray-600 rounded shadow-sm">
                                                            {key}
                                                        </kbd>
                                                        {keyIndex < shortcut.keys.length - 1 && (
                                                            <span className="text-gray-500 mx-1">+</span>
                                                        )}
                                                    </React.Fragment>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pro Tips */}
                    <div className="mt-8 p-4 bg-primary-900/20 border border-primary-700/30 rounded-lg">
                        <div className="flex items-start gap-3">
                            <svg className="w-5 h-5 text-primary-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                            <div>
                                <h4 className="text-sm font-semibold text-primary-300 mb-2">💡 Pro Tips</h4>
                                <ul className="text-sm text-gray-300 space-y-1">
                                    <li>• Hold <kbd className="px-1 py-0.5 text-xs bg-gray-700 rounded">Shift</kbd> while dragging to snap clips to grid</li>
                                    <li>• Use <kbd className="px-1 py-0.5 text-xs bg-gray-700 rounded">J-K-L</kbd> for shuttle playback control</li>
                                    <li>• Press <kbd className="px-1 py-0.5 text-xs bg-gray-700 rounded">?</kbd> anytime to see this help</li>
                                    <li>• Right-click clips for quick actions menu</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between p-6 border-t border-gray-700 bg-gray-850">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Press <kbd className="px-1.5 py-0.5 text-xs bg-gray-700 rounded">?</kbd> anytime to toggle this help</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
                    >
                        Got it!
                    </button>
                </div>
            </div>
        </div>
    );
};
