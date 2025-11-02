import React, { useState } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';

interface Transition {
    type: 'fade' | 'crossfade' | 'wipe' | 'dissolve' | 'slide' | 'zoom';
    duration: number; // in seconds
    direction?: 'left' | 'right' | 'up' | 'down';
}

interface TransitionsPanelProps {
    onClose: () => void;
}

const transitionTypes = [
    { type: 'fade', label: 'Fade', description: 'Fade to black' },
    { type: 'crossfade', label: 'Crossfade', description: 'Smooth blend between clips' },
    { type: 'wipe', label: 'Wipe', description: 'Wipe transition with direction' },
    { type: 'dissolve', label: 'Dissolve', description: 'Gradual dissolve' },
    { type: 'slide', label: 'Slide', description: 'Slide in from direction' },
    { type: 'zoom', label: 'Zoom', description: 'Zoom in/out transition' },
] as const;

const directions = ['left', 'right', 'up', 'down'] as const;

export const TransitionsPanel: React.FC<TransitionsPanelProps> = ({ onClose }) => {
    const { selectedClipId, updateClip, timeline } = useTimelineStore();
    const [selectedType, setSelectedType] = useState<Transition['type']>('crossfade');
    const [duration, setDuration] = useState(1.0);
    const [direction, setDirection] = useState<'left' | 'right' | 'up' | 'down'>('right');

    // Find the selected clip
    const selectedClip = selectedClipId
        ? timeline.tracks.flatMap(track => track.clips).find(clip => clip.id === selectedClipId)
        : null;

    const appliedTransition = selectedClip?.transition;

    const handleApplyTransition = () => {
        if (!selectedClipId) return;

        const transition: Transition = {
            type: selectedType,
            duration,
        };

        // Add direction for wipe and slide transitions
        if (selectedType === 'wipe' || selectedType === 'slide') {
            transition.direction = direction;
        }

        updateClip(selectedClipId, { transition });
    };

    const handleRemoveTransition = () => {
        if (!selectedClipId) return;
        updateClip(selectedClipId, { transition: undefined });
    };

    const needsDirection = selectedType === 'wipe' || selectedType === 'slide';

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 w-full max-w-2xl">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">Transition Effects</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {!selectedClipId ? (
                    <div className="text-center py-12 text-gray-400">
                        Select a clip to add transition effects
                    </div>
                ) : (
                    <>
                        <div className="mb-6">
                            <h3 className="text-sm font-medium mb-3">Select Transition Type</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {transitionTypes.map(({ type, label, description }) => (
                                    <button
                                        key={type}
                                        onClick={() => setSelectedType(type)}
                                        className={`p-4 rounded-lg border-2 transition-all text-left ${selectedType === type
                                                ? 'border-primary-500 bg-primary-500/10'
                                                : 'border-gray-600 hover:border-gray-500'
                                            }`}
                                    >
                                        <div className="font-medium mb-1">{label}</div>
                                        <div className="text-xs text-gray-400">{description}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium mb-2">
                                Duration: {duration.toFixed(1)}s
                            </label>
                            <input
                                type="range"
                                min="0.1"
                                max="3"
                                step="0.1"
                                value={duration}
                                onChange={(e) => setDuration(parseFloat(e.target.value))}
                                className="w-full"
                            />
                            <div className="flex justify-between text-xs text-gray-400 mt-1">
                                <span>0.1s</span>
                                <span>3.0s</span>
                            </div>
                        </div>

                        {needsDirection && (
                            <div className="mb-6">
                                <h3 className="text-sm font-medium mb-3">Direction</h3>
                                <div className="grid grid-cols-4 gap-2">
                                    {directions.map((dir) => (
                                        <button
                                            key={dir}
                                            onClick={() => setDirection(dir)}
                                            className={`p-3 rounded-lg border-2 capitalize transition-all ${direction === dir
                                                    ? 'border-primary-500 bg-primary-500/10'
                                                    : 'border-gray-600 hover:border-gray-500'
                                                }`}
                                        >
                                            {dir}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {appliedTransition && (
                            <div className="mb-6 p-4 bg-gray-700 rounded-lg">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="font-medium">Current Transition</div>
                                        <div className="text-sm text-gray-400 capitalize">
                                            {appliedTransition.type}
                                            {appliedTransition.direction && ` - ${appliedTransition.direction}`}
                                            {' '}
                                            ({appliedTransition.duration}s)
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleRemoveTransition}
                                        className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm transition-colors"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-3">
                            <button
                                onClick={handleApplyTransition}
                                className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors font-medium"
                            >
                                Apply Transition
                            </button>
                            <button
                                onClick={onClose}
                                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
