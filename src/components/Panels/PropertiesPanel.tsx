import React from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { useMediaStore } from '../../stores/mediaStore';
import { formatTime } from '../../utils/helpers';

export const PropertiesPanel: React.FC = () => {
    const { selectedClipId, updateClip, timeline, splitClip, duplicateClip } = useTimelineStore();
    const { mediaItems } = useMediaStore();

    // Find the selected clip
    let selectedClip = null;
    for (const track of timeline.tracks) {
        const clip = track.clips.find(c => c.id === selectedClipId);
        if (clip) {
            selectedClip = clip;
            break;
        }
    }

    if (!selectedClip) {
        return (
            <div className="h-full flex flex-col p-4 bg-gray-800">
                <h2 className="text-lg font-semibold text-white mb-4">Properties</h2>
                <div className="flex-1 flex items-center justify-center text-gray-500">
                    <p>Select a clip to view properties</p>
                </div>
            </div>
        );
    }

    const mediaItem = mediaItems.find(m => m.id === selectedClip.mediaId);

    const handleVolumeChange = (volume: number) => {
        if (selectedClip) {
            updateClip(selectedClip.id, { volume });
        }
    };

    const handleAudioToggle = () => {
        if (selectedClip) {
            updateClip(selectedClip.id, { audioEnabled: !selectedClip.audioEnabled });
        }
    };

    const handleDurationChange = (duration: number) => {
        if (selectedClip) {
            updateClip(selectedClip.id, { duration: Math.max(0.1, duration) });
        }
    };

    return (
        <div className="h-full flex flex-col p-4 bg-gray-800 overflow-y-auto">
            <h2 className="text-lg font-semibold text-white mb-4">Properties</h2>

            {/* Clip Info */}
            <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-400 mb-2">Clip Information</h3>
                <div className="bg-gray-900 rounded-lg p-3 space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Name:</span>
                        <span className="text-white truncate ml-2">{mediaItem?.name || 'Unknown'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Type:</span>
                        <span className="text-white">{selectedClip.trackType}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Start Time:</span>
                        <span className="text-white">{formatTime(selectedClip.startTime)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Duration:</span>
                        <span className="text-white">{formatTime(selectedClip.duration)}</span>
                    </div>
                </div>
            </div>

            {/* Timing Controls */}
            <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-400 mb-2">Timing</h3>
                <div className="space-y-3">
                    <div>
                        <label className="text-xs text-gray-400 block mb-1">Duration (seconds)</label>
                        <input
                            type="number"
                            value={selectedClip.duration.toFixed(2)}
                            onChange={(e) => handleDurationChange(parseFloat(e.target.value))}
                            step="0.1"
                            min="0.1"
                            className="w-full bg-gray-900 text-white px-3 py-2 rounded border border-gray-700 focus:border-primary-500 focus:outline-none"
                        />
                    </div>

                    {/* Split at Current Time */}
                    <button
                        onClick={() => splitClip(selectedClip.id, timeline.currentTime)}
                        disabled={timeline.currentTime <= selectedClip.startTime || timeline.currentTime >= selectedClip.startTime + selectedClip.duration}
                        className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white px-3 py-2 rounded transition-colors text-sm font-medium"
                        title="Split clip at playhead position"
                    >
                        ✂️ Split at Playhead
                    </button>

                    {/* Duplicate Clip */}
                    <button
                        onClick={() => duplicateClip(selectedClip.id)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded transition-colors text-sm font-medium"
                        title="Duplicate this clip (Ctrl+D)"
                    >
                        📋 Duplicate Clip
                    </button>
                </div>
            </div>

            {/* Audio Controls */}
            {(selectedClip.trackType === 'video' || selectedClip.trackType === 'audio') && (
                <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-400 mb-2">Audio</h3>
                    <div className="space-y-3">
                        {/* Audio Enable/Disable */}
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-300">Enable Audio</span>
                            <button
                                onClick={handleAudioToggle}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${selectedClip.audioEnabled ? 'bg-primary-600' : 'bg-gray-600'
                                    }`}
                            >
                                <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${selectedClip.audioEnabled ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                />
                            </button>
                        </div>

                        {/* Volume Slider */}
                        {selectedClip.audioEnabled && (
                            <>
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="text-xs text-gray-400">Volume</label>
                                        <span className="text-xs text-white">{Math.round(selectedClip.volume * 100)}%</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="2"
                                        step="0.01"
                                        value={selectedClip.volume}
                                        onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                                        className="w-full h-2 bg-gray-900 rounded-lg appearance-none cursor-pointer accent-primary-500"
                                    />
                                </div>

                                {/* Fade In */}
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="text-xs text-gray-400">Fade In</label>
                                        <span className="text-xs text-white">{(selectedClip.fadeIn || 0).toFixed(1)}s</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max={Math.min(selectedClip.duration / 2, 5)}
                                        step="0.1"
                                        value={selectedClip.fadeIn || 0}
                                        onChange={(e) => updateClip(selectedClip.id, { fadeIn: parseFloat(e.target.value) })}
                                        className="w-full h-2 bg-gray-900 rounded-lg appearance-none cursor-pointer accent-green-500"
                                    />
                                </div>

                                {/* Fade Out */}
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="text-xs text-gray-400">Fade Out</label>
                                        <span className="text-xs text-white">{(selectedClip.fadeOut || 0).toFixed(1)}s</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max={Math.min(selectedClip.duration / 2, 5)}
                                        step="0.1"
                                        value={selectedClip.fadeOut || 0}
                                        onChange={(e) => updateClip(selectedClip.id, { fadeOut: parseFloat(e.target.value) })}
                                        className="w-full h-2 bg-gray-900 rounded-lg appearance-none cursor-pointer accent-orange-500"
                                    />
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Transform Controls (for future use) */}
            <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-400 mb-2">Transform</h3>
                <div className="bg-gray-900 rounded-lg p-3 text-center text-gray-500 text-xs">
                    Transform controls coming soon
                </div>
            </div>

            {/* Effects (for future use) */}
            <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-400 mb-2">Effects</h3>
                <div className="bg-gray-900 rounded-lg p-3 text-center text-gray-500 text-xs">
                    {selectedClip.effects.length > 0
                        ? `${selectedClip.effects.length} effect(s) applied`
                        : 'No effects applied'
                    }
                </div>
            </div>

            {/* Keyboard Shortcuts Help */}
            <div className="mt-auto pt-4 border-t border-gray-700">
                <h3 className="text-sm font-medium text-gray-400 mb-2">Keyboard Shortcuts</h3>
                <div className="space-y-1 text-xs text-gray-500">
                    <div className="flex justify-between">
                        <span>Play/Pause</span>
                        <span className="text-gray-400">Space</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Copy/Paste</span>
                        <span className="text-gray-400">Cmd+C / Cmd+V</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Duplicate</span>
                        <span className="text-gray-400">Cmd+D</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Split Clip</span>
                        <span className="text-gray-400">S</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Delete Clip</span>
                        <span className="text-gray-400">Delete</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Navigate</span>
                        <span className="text-gray-400">← → ↑ ↓</span>
                    </div>
                    <div className="flex justify-between">
                        <span>J/K/L</span>
                        <span className="text-gray-400">Rewind/Pause/Forward</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
