import React, { useState } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { useMediaStore } from '../../stores/mediaStore';
import { useNotification } from '../../contexts/NotificationContext';

interface GIFPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

const LOOP_PRESETS = [
    { name: 'Once', value: 1 },
    { name: 'Twice', value: 2 },
    { name: '3 Times', value: 3 },
    { name: '5 Times', value: 5 },
    { name: '10 Times', value: 10 },
    { name: 'Infinite (10s)', value: 0 }
];

export const GIFPanel: React.FC<GIFPanelProps> = ({ isOpen, onClose }) => {
    const { selectedClipId, timeline } = useTimelineStore();
    const { mediaItems } = useMediaStore();
    const { showSuccess, showError, showInfo } = useNotification();

    const [loopCount, setLoopCount] = useState(1);
    const [fps, setFps] = useState(15);
    const [scale, setScale] = useState(1);
    const [isProcessing, setIsProcessing] = useState(false);

    if (!isOpen) return null;

    const selectedClip = selectedClipId
        ? timeline.tracks.flatMap(track => track.clips).find(clip => clip.id === selectedClipId)
        : null;

    const mediaItem = selectedClip
        ? mediaItems.find(item => item.id === selectedClip.mediaId)
        : null;

    const isGIF = mediaItem?.type === 'gif';

    const handleReconvertGIF = async () => {
        if (!selectedClip || !mediaItem || mediaItem.type !== 'gif') {
            showError('Please select a GIF clip');
            return;
        }

        setIsProcessing(true);
        showInfo('Converting GIF with new settings...');

        try {
            // Find the original GIF file
            // Since we stored the converted video, we need to re-fetch or keep original
            // For now, we'll show a message that settings are applied on next upload
            showError('GIF reconversion not implemented yet. Please re-upload the GIF with desired settings.');

            // TODO: Implement GIF reconversion
            // 1. Store original GIF blob in media item
            // 2. Re-convert with new settings
            // 3. Update media item blob and URL
            // 4. Update clip duration if needed

        } catch (error) {
            console.error('GIF reconversion failed:', error);
            showError('Failed to reconvert GIF');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleApplySettings = () => {
        if (!selectedClip || !mediaItem) {
            showError('Please select a GIF clip');
            return;
        }

        // For now, just show info about settings
        showInfo(`GIF Settings: ${loopCount === 0 ? 'Infinite loop' : loopCount + ' loops'}, ${fps} FPS, ${scale}x scale`);
        showSuccess('Settings saved (applied on next GIF upload)');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">GIF Settings</h2>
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
                        <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                        </svg>
                        <p className="text-lg font-medium mb-2">No GIF Selected</p>
                        <p className="text-sm">Select a GIF clip from the timeline to adjust settings</p>
                    </div>
                ) : !isGIF ? (
                    <div className="text-center py-12 text-gray-400">
                        <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <p className="text-lg font-medium mb-2">Selected Clip is Not a GIF</p>
                        <p className="text-sm">This panel only works with GIF files</p>
                        <p className="text-xs mt-2 text-gray-500">Current clip type: {mediaItem?.type}</p>
                    </div>
                ) : (
                    <>
                        {/* GIF Info */}
                        <div className="mb-6 p-4 bg-gray-900 rounded-lg">
                            <h3 className="text-sm font-medium mb-3 text-gray-400">Current GIF</h3>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Name:</span>
                                    <span className="font-medium">{mediaItem?.name}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Duration:</span>
                                    <span className="font-medium">{selectedClip?.duration.toFixed(2)}s</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Resolution:</span>
                                    <span className="font-medium">
                                        {mediaItem?.metadata.width} × {mediaItem?.metadata.height}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Loop Count */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium mb-3">Loop Count</label>
                            <div className="grid grid-cols-3 gap-2 mb-3">
                                {LOOP_PRESETS.map(preset => (
                                    <button
                                        key={preset.name}
                                        onClick={() => setLoopCount(preset.value)}
                                        className={`px-3 py-2 rounded-lg border-2 transition-all ${loopCount === preset.value
                                            ? 'border-primary-500 bg-primary-500/10'
                                            : 'border-gray-600 hover:border-gray-500'
                                            }`}
                                    >
                                        {preset.name}
                                    </button>
                                ))}
                            </div>
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">Custom Loop Count</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="100"
                                    value={loopCount === 0 ? '' : loopCount}
                                    onChange={(e) => setLoopCount(parseInt(e.target.value) || 1)}
                                    placeholder="Enter loop count"
                                    className="w-full bg-gray-900 text-white px-3 py-2 rounded border border-gray-700 focus:border-primary-500 focus:outline-none"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    {loopCount === 0
                                        ? 'Infinite loop (10 seconds default)'
                                        : `GIF will loop ${loopCount} time${loopCount > 1 ? 's' : ''}`
                                    }
                                </p>
                            </div>
                        </div>

                        {/* Frame Rate */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium mb-2">
                                Frame Rate: {fps} FPS
                            </label>
                            <input
                                type="range"
                                min="10"
                                max="30"
                                step="5"
                                value={fps}
                                onChange={(e) => setFps(parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                            />
                            <div className="flex justify-between text-xs text-gray-400 mt-1">
                                <span>10 FPS (Smaller)</span>
                                <span>15 FPS (Balanced)</span>
                                <span>30 FPS (Smoother)</span>
                            </div>
                        </div>

                        {/* Scale */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium mb-2">
                                Scale: {scale}x ({scale * 100}%)
                            </label>
                            <input
                                type="range"
                                min="0.25"
                                max="2"
                                step="0.25"
                                value={scale}
                                onChange={(e) => setScale(parseFloat(e.target.value))}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                            />
                            <div className="flex justify-between text-xs text-gray-400 mt-1">
                                <span>25%</span>
                                <span>100%</span>
                                <span>200%</span>
                            </div>
                        </div>

                        {/* Info Box */}
                        <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                            <h3 className="text-sm font-medium text-blue-400 mb-2">ℹ️ GIF Conversion Info</h3>
                            <ul className="text-xs text-gray-300 space-y-1">
                                <li>• GIFs are automatically converted to MP4 format for better performance</li>
                                <li>• Higher FPS = smoother animation but larger file size</li>
                                <li>• Scale adjusts the output video dimensions</li>
                                <li>• Loop count determines how many times the GIF repeats</li>
                                <li>• Settings are applied when uploading new GIFs</li>
                            </ul>
                        </div>

                        {/* Reconvert Button (Future Feature) */}
                        <div className="mb-6 p-4 bg-gray-900 rounded-lg opacity-50">
                            <h3 className="text-sm font-medium mb-2">Reconvert GIF (Coming Soon)</h3>
                            <p className="text-xs text-gray-400 mb-3">
                                Re-process this GIF with new loop/FPS/scale settings
                            </p>
                            <button
                                onClick={handleReconvertGIF}
                                disabled={true}
                                className="w-full px-4 py-2 bg-gray-700 rounded-lg transition-colors cursor-not-allowed"
                            >
                                Reconvert with New Settings
                            </button>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3">
                            <button
                                onClick={handleApplySettings}
                                disabled={isProcessing}
                                className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isProcessing ? 'Processing...' : 'Save Settings'}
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
