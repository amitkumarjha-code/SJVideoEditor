import React, { useState } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { TextOverlay } from '../../types/timeline';
import { TextStylePresets } from './TextStylePresets';
import { generateId } from '../../utils/helpers';

interface TextEditorProps {
    isOpen: boolean;
    onClose: () => void;
}

export const TextEditor: React.FC<TextEditorProps> = ({ isOpen, onClose }) => {
    const { timeline, selectedClipId, updateClip } = useTimelineStore();
    const [text, setText] = useState('Your Text Here');
    const [fontSize, setFontSize] = useState(48);
    const [fontFamily, setFontFamily] = useState('Arial');
    const [color, setColor] = useState('#ffffff');
    const [backgroundColor, setBackgroundColor] = useState('');
    const [fontWeight, setFontWeight] = useState('normal');
    const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center');
    const [duration, setDuration] = useState(5);
    const [showPresets, setShowPresets] = useState(false);

    if (!isOpen) return null;

    const handleApplyPreset = (style: any) => {
        if (style.fontFamily) setFontFamily(style.fontFamily);
        if (style.fontSize) setFontSize(style.fontSize);
        if (style.fontWeight) setFontWeight(style.fontWeight);
        if (style.color) setColor(style.color);
        if (style.backgroundColor) setBackgroundColor(style.backgroundColor);
        if (style.textAlign) setTextAlign(style.textAlign);
        setShowPresets(false);
    };

    const fontFamilies = [
        'Arial',
        'Helvetica',
        'Times New Roman',
        'Courier New',
        'Georgia',
        'Verdana',
        'Impact',
        'Comic Sans MS',
        'Trebuchet MS',
        'Arial Black'
    ];

    const handleAddText = () => {
        const newTextOverlay: TextOverlay = {
            id: generateId(),
            text,
            startTime: timeline.currentTime,
            duration,
            position: { x: 50, y: 50 }, // Center position (percentage)
            style: {
                fontFamily,
                fontSize,
                fontWeight,
                color,
                backgroundColor,
                opacity: 1,
                rotation: 0,
                textAlign
            }
        };

        if (selectedClipId) {
            // Add to selected clip
            let targetClip = null;
            for (const track of timeline.tracks) {
                const clip = track.clips.find(c => c.id === selectedClipId);
                if (clip) {
                    targetClip = clip;
                    break;
                }
            }

            if (targetClip) {
                updateClip(selectedClipId, {
                    textOverlays: [...targetClip.textOverlays, newTextOverlay]
                });
            }
        } else {
            // Add to first video track as a new text clip
            const videoTrack = timeline.tracks.find(t => t.type === 'video');
            if (videoTrack) {
                // This would need a different implementation to add standalone text
                alert('Please select a video clip first, or this feature needs standalone text clips implementation');
            }
        }

        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-700 sticky top-0 bg-gray-800">
                    <h2 className="text-2xl font-bold text-white">Add Text Overlay</h2>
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
                <div className="p-6 space-y-6">
                    {/* Presets Section */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-medium text-gray-300">
                                Quick Start with Presets
                            </label>
                            <button
                                onClick={() => setShowPresets(!showPresets)}
                                className="text-xs text-primary-400 hover:text-primary-300"
                            >
                                {showPresets ? 'Hide Presets' : 'Show Presets'}
                            </button>
                        </div>

                        {showPresets && (
                            <div className="bg-gray-900 rounded-lg p-4 mb-4">
                                <TextStylePresets onApplyPreset={handleApplyPreset} />
                            </div>
                        )}
                    </div>

                    {/* Preview */}
                    <div className="bg-black rounded-lg p-8 min-h-[200px] flex items-center justify-center">
                        <div
                            style={{
                                fontFamily,
                                fontSize: `${fontSize}px`,
                                color,
                                backgroundColor: backgroundColor || 'transparent',
                                fontWeight,
                                textAlign,
                                padding: backgroundColor ? '10px 20px' : '0',
                                borderRadius: backgroundColor ? '8px' : '0'
                            }}
                        >
                            {text}
                        </div>
                    </div>

                    {/* Text Input */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Text Content
                        </label>
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            rows={3}
                            className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-700 focus:border-primary-500 focus:outline-none resize-none"
                            placeholder="Enter your text..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Font Family */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Font Family
                            </label>
                            <select
                                value={fontFamily}
                                onChange={(e) => setFontFamily(e.target.value)}
                                className="w-full bg-gray-900 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-primary-500 focus:outline-none"
                            >
                                {fontFamilies.map(font => (
                                    <option key={font} value={font}>{font}</option>
                                ))}
                            </select>
                        </div>

                        {/* Font Size */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Font Size: {fontSize}px
                            </label>
                            <input
                                type="range"
                                min="12"
                                max="120"
                                value={fontSize}
                                onChange={(e) => setFontSize(parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-900 rounded-lg appearance-none cursor-pointer accent-primary-500"
                            />
                        </div>

                        {/* Font Weight */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Font Weight
                            </label>
                            <select
                                value={fontWeight}
                                onChange={(e) => setFontWeight(e.target.value)}
                                className="w-full bg-gray-900 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-primary-500 focus:outline-none"
                            >
                                <option value="normal">Normal</option>
                                <option value="bold">Bold</option>
                                <option value="lighter">Light</option>
                            </select>
                        </div>

                        {/* Text Alignment */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Alignment
                            </label>
                            <div className="flex gap-2">
                                {(['left', 'center', 'right'] as const).map(align => (
                                    <button
                                        key={align}
                                        onClick={() => setTextAlign(align)}
                                        className={`flex-1 py-2 px-4 rounded-lg border transition-colors ${textAlign === align
                                            ? 'bg-primary-600 border-primary-600 text-white'
                                            : 'bg-gray-900 border-gray-700 text-gray-300 hover:border-gray-600'
                                            }`}
                                    >
                                        {align.charAt(0).toUpperCase() + align.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Text Color */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Text Color
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="color"
                                    value={color}
                                    onChange={(e) => setColor(e.target.value)}
                                    className="h-10 w-20 bg-gray-900 rounded border border-gray-700 cursor-pointer"
                                />
                                <input
                                    type="text"
                                    value={color}
                                    onChange={(e) => setColor(e.target.value)}
                                    className="flex-1 bg-gray-900 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Background Color */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Background Color (Optional)
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="color"
                                    value={backgroundColor || '#000000'}
                                    onChange={(e) => setBackgroundColor(e.target.value)}
                                    className="h-10 w-20 bg-gray-900 rounded border border-gray-700 cursor-pointer"
                                />
                                <input
                                    type="text"
                                    value={backgroundColor}
                                    onChange={(e) => setBackgroundColor(e.target.value)}
                                    placeholder="None"
                                    className="flex-1 bg-gray-900 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Duration */}
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Duration: {duration}s
                            </label>
                            <input
                                type="range"
                                min="1"
                                max="30"
                                value={duration}
                                onChange={(e) => setDuration(parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-900 rounded-lg appearance-none cursor-pointer accent-primary-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-700 sticky bottom-0 bg-gray-800">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleAddText}
                        className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Text
                    </button>
                </div>
            </div>
        </div>
    );
};
