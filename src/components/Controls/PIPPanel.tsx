import React, { useState } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { useMediaStore } from '../../stores/mediaStore';
import { PIPOverlay } from '../../types/timeline';
import { generateId } from '../../utils/helpers';

interface PIPPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

const PRESET_POSITIONS = [
    { name: 'Top Left', x: 5, y: 5 },
    { name: 'Top Right', x: 75, y: 5 },
    { name: 'Bottom Left', x: 5, y: 75 },
    { name: 'Bottom Right', x: 75, y: 75 },
    { name: 'Center', x: 37.5, y: 37.5 },
];

const PRESET_SIZES = [
    { name: 'Small', width: 20, height: 15 },
    { name: 'Medium', width: 30, height: 22.5 },
    { name: 'Large', width: 40, height: 30 },
];

export const PIPPanel: React.FC<PIPPanelProps> = ({ isOpen, onClose }) => {
    const { selectedClipId, updateClip, timeline } = useTimelineStore();
    const { mediaItems } = useMediaStore();
    const [selectedMediaId, setSelectedMediaId] = useState<string>('');
    const [position, setPosition] = useState({ x: 75, y: 75 });
    const [size, setSize] = useState({ width: 25, height: 18.75 });
    const [borderWidth, setBorderWidth] = useState(2);
    const [borderColor, setBorderColor] = useState('#ffffff');
    const [borderRadius, setBorderRadius] = useState(8);
    const [shadow, setShadow] = useState(true);

    if (!isOpen) return null;

    const selectedClip = selectedClipId
        ? timeline.tracks.flatMap(track => track.clips).find(clip => clip.id === selectedClipId)
        : null;

    const availableMedia = mediaItems.filter(item =>
        item.type === 'video' || item.type === 'image'
    );

    const handleAddPIP = () => {
        if (!selectedClipId || !selectedMediaId) return;

        const newPIP: PIPOverlay = {
            id: generateId(),
            mediaId: selectedMediaId,
            startTime: 0,
            duration: selectedClip?.duration || 5,
            position: { x: position.x, y: position.y },
            size: { width: size.width, height: size.height },
            border: {
                width: borderWidth,
                color: borderColor,
                radius: borderRadius,
            },
            shadow,
        };

        const updatedPIPs = [...(selectedClip?.pipOverlays || []), newPIP];
        updateClip(selectedClipId, { pipOverlays: updatedPIPs });
    };

    const handleRemovePIP = (pipId: string) => {
        if (!selectedClipId || !selectedClip) return;
        const updatedPIPs = selectedClip.pipOverlays.filter(pip => pip.id !== pipId);
        updateClip(selectedClipId, { pipOverlays: updatedPIPs });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">Picture-in-Picture</h2>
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
                        Select a clip to add Picture-in-Picture overlays
                    </div>
                ) : (
                    <>
                        {/* Media Selection */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium mb-2">Select Media for PIP</label>
                            <select
                                value={selectedMediaId}
                                onChange={(e) => setSelectedMediaId(e.target.value)}
                                className="w-full bg-gray-900 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-primary-500 focus:outline-none"
                            >
                                <option value="">Choose media...</option>
                                {availableMedia.map(item => (
                                    <option key={item.id} value={item.id}>
                                        {item.name} ({item.type})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Position Presets */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium mb-2">Position</label>
                            <div className="grid grid-cols-5 gap-2">
                                {PRESET_POSITIONS.map(preset => (
                                    <button
                                        key={preset.name}
                                        onClick={() => setPosition({ x: preset.x, y: preset.y })}
                                        className={`px-3 py-2 rounded-lg border-2 transition-all text-sm ${position.x === preset.x && position.y === preset.y
                                                ? 'border-primary-500 bg-primary-500/10'
                                                : 'border-gray-600 hover:border-gray-500'
                                            }`}
                                    >
                                        {preset.name}
                                    </button>
                                ))}
                            </div>
                            <div className="grid grid-cols-2 gap-4 mt-3">
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">X Position (%)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={position.x}
                                        onChange={(e) => setPosition({ ...position, x: parseFloat(e.target.value) })}
                                        className="w-full bg-gray-900 text-white px-3 py-1 rounded border border-gray-700 focus:border-primary-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Y Position (%)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={position.y}
                                        onChange={(e) => setPosition({ ...position, y: parseFloat(e.target.value) })}
                                        className="w-full bg-gray-900 text-white px-3 py-1 rounded border border-gray-700 focus:border-primary-500 focus:outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Size Presets */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium mb-2">Size</label>
                            <div className="grid grid-cols-3 gap-2">
                                {PRESET_SIZES.map(preset => (
                                    <button
                                        key={preset.name}
                                        onClick={() => setSize({ width: preset.width, height: preset.height })}
                                        className={`px-3 py-2 rounded-lg border-2 transition-all ${size.width === preset.width
                                                ? 'border-primary-500 bg-primary-500/10'
                                                : 'border-gray-600 hover:border-gray-500'
                                            }`}
                                    >
                                        {preset.name}
                                    </button>
                                ))}
                            </div>
                            <div className="grid grid-cols-2 gap-4 mt-3">
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Width (%)</label>
                                    <input
                                        type="number"
                                        min="10"
                                        max="50"
                                        value={size.width}
                                        onChange={(e) => setSize({ ...size, width: parseFloat(e.target.value) })}
                                        className="w-full bg-gray-900 text-white px-3 py-1 rounded border border-gray-700 focus:border-primary-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Height (%)</label>
                                    <input
                                        type="number"
                                        min="10"
                                        max="50"
                                        value={size.height}
                                        onChange={(e) => setSize({ ...size, height: parseFloat(e.target.value) })}
                                        className="w-full bg-gray-900 text-white px-3 py-1 rounded border border-gray-700 focus:border-primary-500 focus:outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Border Settings */}
                        <div className="mb-6 p-4 bg-gray-900 rounded-lg">
                            <h3 className="text-sm font-medium mb-3">Border & Effects</h3>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">
                                        Border Width: {borderWidth}px
                                    </label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="10"
                                        value={borderWidth}
                                        onChange={(e) => setBorderWidth(parseInt(e.target.value))}
                                        className="w-full"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Border Color</label>
                                    <input
                                        type="color"
                                        value={borderColor}
                                        onChange={(e) => setBorderColor(e.target.value)}
                                        className="w-full h-10 rounded border border-gray-700"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">
                                        Border Radius: {borderRadius}px
                                    </label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="20"
                                        value={borderRadius}
                                        onChange={(e) => setBorderRadius(parseInt(e.target.value))}
                                        className="w-full"
                                    />
                                </div>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={shadow}
                                        onChange={(e) => setShadow(e.target.checked)}
                                        className="w-4 h-4"
                                    />
                                    <label className="text-sm">Add shadow</label>
                                </div>
                            </div>
                        </div>

                        {/* Current PIPs */}
                        {selectedClip && selectedClip.pipOverlays.length > 0 && (
                            <div className="mb-6">
                                <h3 className="text-sm font-medium mb-3">Active PIP Overlays</h3>
                                <div className="space-y-2">
                                    {selectedClip.pipOverlays.map(pip => {
                                        const media = mediaItems.find(m => m.id === pip.mediaId);
                                        return (
                                            <div
                                                key={pip.id}
                                                className="flex items-center justify-between p-3 bg-gray-900 rounded-lg"
                                            >
                                                <div>
                                                    <div className="font-medium">{media?.name || 'Unknown'}</div>
                                                    <div className="text-xs text-gray-400">
                                                        Position: ({pip.position.x}%, {pip.position.y}%) |
                                                        Size: {pip.size.width}% × {pip.size.height}%
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => handleRemovePIP(pip.id)}
                                                    className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm transition-colors"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-3">
                            <button
                                onClick={handleAddPIP}
                                disabled={!selectedMediaId}
                                className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Add PIP Overlay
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
