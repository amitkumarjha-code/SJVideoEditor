import React from 'react';
import { useHistoryStore } from '../../stores/historyStore';
import { useTimelineStore } from '../../stores/timelineStore';
import { useNotification } from '../../contexts/NotificationContext';
import { Tooltip } from '../UI/Tooltip';

interface HistoryPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ isOpen, onClose }) => {
    const { canUndo, canRedo, undo, redo, clearHistory, getHistoryList } = useHistoryStore();
    const { restoreTimeline } = useTimelineStore();
    const { showSuccess } = useNotification();

    const { past, future } = getHistoryList();

    const handleUndo = () => {
        if (!canUndo()) return;
        const previousTimeline = undo();
        if (previousTimeline) {
            restoreTimeline(previousTimeline);
            showSuccess('Undo');
        }
    };

    const handleRedo = () => {
        if (!canRedo()) return;
        const nextTimeline = redo();
        if (nextTimeline) {
            restoreTimeline(nextTimeline);
            showSuccess('Redo');
        }
    };

    const handleClearHistory = () => {
        const confirm = window.confirm('Clear all history? This cannot be undone.');
        if (!confirm) return;
        clearHistory();
        showSuccess('History cleared');
    };

    const formatTime = (timestamp: number) => {
        const now = Date.now();
        const diff = now - timestamp;
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);

        if (seconds < 60) return `${seconds}s ago`;
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return new Date(timestamp).toLocaleTimeString();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg border border-gray-700 shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col">
                {/* Header */}
                <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <h2 className="text-xl font-bold text-white">History</h2>
                        <span className="text-sm text-gray-400">
                            {past.length + future.length + 1} action{past.length + future.length !== 0 ? 's' : ''}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Tooltip content="Undo (Ctrl+Z)" position="bottom">
                            <button
                                onClick={handleUndo}
                                disabled={!canUndo()}
                                className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                                </svg>
                            </button>
                        </Tooltip>
                        <Tooltip content="Redo (Ctrl+Y)" position="bottom">
                            <button
                                onClick={handleRedo}
                                disabled={!canRedo()}
                                className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6" />
                                </svg>
                            </button>
                        </Tooltip>
                        <button
                            onClick={onClose}
                            className="p-2 text-gray-400 hover:text-white transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4">
                    {past.length === 0 && future.length === 0 ? (
                        <div className="text-center py-12">
                            <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-gray-400 text-lg">No history yet</p>
                            <p className="text-gray-500 text-sm mt-2">Your actions will appear here</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {/* Future actions (redoable) */}
                            {future.length > 0 && (
                                <div className="space-y-1">
                                    {future.map((entry, index) => (
                                        <div
                                            key={`future-${index}`}
                                            className="flex items-center gap-3 p-3 rounded bg-gray-700/30 border border-gray-700/50"
                                        >
                                            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                            <div className="flex-1">
                                                <p className="text-sm text-gray-400">{entry.action}</p>
                                                <p className="text-xs text-gray-600">{formatTime(entry.timestamp)}</p>
                                            </div>
                                        </div>
                                    )).reverse()}
                                </div>
                            )}

                            {/* Current state */}
                            <div className="flex items-center gap-3 p-3 rounded bg-primary-600/20 border-2 border-primary-600">
                                <svg className="w-5 h-5 text-primary-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <div className="flex-1">
                                    <p className="text-sm text-white font-medium">Current State</p>
                                    <p className="text-xs text-primary-300">You are here</p>
                                </div>
                            </div>

                            {/* Past actions (undoable) */}
                            {past.length > 0 && (
                                <div className="space-y-1">
                                    {past.map((entry, index) => (
                                        <div
                                            key={`past-${index}`}
                                            className="flex items-center gap-3 p-3 rounded bg-gray-700/50 border border-gray-600 hover:bg-gray-700 transition-colors"
                                        >
                                            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            <div className="flex-1">
                                                <p className="text-sm text-white">{entry.action}</p>
                                                <p className="text-xs text-gray-500">{formatTime(entry.timestamp)}</p>
                                            </div>
                                        </div>
                                    )).reverse()}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-700 flex items-center justify-between">
                    <div className="text-xs text-gray-400">
                        <kbd className="px-2 py-1 bg-gray-700 rounded">Ctrl+Z</kbd> Undo •
                        <kbd className="px-2 py-1 bg-gray-700 rounded ml-2">Ctrl+Y</kbd> Redo
                    </div>
                    <button
                        onClick={handleClearHistory}
                        disabled={past.length === 0}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    >
                        Clear History
                    </button>
                </div>
            </div>
        </div>
    );
};
