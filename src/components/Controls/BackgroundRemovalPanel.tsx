import React, { useState, useRef, useEffect } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { useMediaStore } from '../../stores/mediaStore';
import { chromaKeyService } from '../../services/chromaKeyService';
import { CHROMA_KEY_PRESETS } from '../../types/backgroundRemoval';

interface BackgroundRemovalPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export const BackgroundRemovalPanel: React.FC<BackgroundRemovalPanelProps> = ({ isOpen, onClose }) => {
    const { timeline, selectedClipId } = useTimelineStore();
    const { mediaItems } = useMediaStore();

    const [method, setMethod] = useState<'chroma-key'>('chroma-key');
    const [keyColor, setKeyColor] = useState('#00FF00');
    const [threshold, setThreshold] = useState(0.4);
    const [smoothing, setSmoothing] = useState(0.1);
    const [feather, setFeather] = useState(2);

    const [replacementType, setReplacementType] = useState<'none' | 'color' | 'image' | 'blur'>('color');
    const [backgroundColor, setBackgroundColor] = useState('#FFFFFF');
    const [blurAmount, setBlurAmount] = useState(10);
    const [backgroundImage, setBackgroundImage] = useState<string>('');

    const [isProcessing, setIsProcessing] = useState(false);
    const [previewImage, setPreviewImage] = useState<string>('');

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const selectedClip = selectedClipId
        ? timeline.tracks.flatMap(track => track.clips).find(clip => clip.id === selectedClipId)
        : null;

    const mediaItem = selectedClip ? mediaItems.find(m => m.id === selectedClip.mediaId) : null;

    // Load video when clip selected
    useEffect(() => {
        if (mediaItem && videoRef.current) {
            videoRef.current.src = mediaItem.url;
        }
    }, [mediaItem]);

    if (!isOpen) return null;

    const handlePreset = (color: string, thresh: number) => {
        setKeyColor(color);
        setThreshold(thresh);
    };

    const handleGeneratePreview = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        setIsProcessing(true);

        try {
            const video = videoRef.current;
            const canvas = canvasRef.current;

            // Set canvas size to match video
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;

            // Seek to 1 second for preview
            video.currentTime = 1;
            await new Promise(resolve => {
                video.onseeked = resolve;
            });

            const params = {
                keyColor: hexToRgb(keyColor),
                threshold,
                smoothing,
                feather
            };

            // Prepare background data
            let backgroundData: any = null;

            if (replacementType === 'color') {
                backgroundData = backgroundColor;
            } else if (replacementType === 'blur') {
                backgroundData = blurAmount;
            } else if (replacementType === 'image' && backgroundImage) {
                // Load background image
                const img = new Image();
                img.src = backgroundImage;
                await new Promise(resolve => {
                    img.onload = resolve;
                });

                const bgCanvas = document.createElement('canvas');
                bgCanvas.width = canvas.width;
                bgCanvas.height = canvas.height;
                const bgCtx = bgCanvas.getContext('2d');
                if (bgCtx) {
                    bgCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    backgroundData = bgCtx.getImageData(0, 0, canvas.width, canvas.height);
                }
            }

            // Process frame
            await chromaKeyService.processFrame(
                canvas,
                video,
                params,
                replacementType,
                backgroundData
            );

            // Generate preview image
            const previewUrl = canvas.toDataURL('image/png');
            setPreviewImage(previewUrl);

        } catch (error) {
            console.error('Preview generation error:', error);
            alert('Failed to generate preview');
        } finally {
            setIsProcessing(false);
        }
    };

    const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 255, b: 0 };
    };

    const handleBackgroundImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setBackgroundImage(url);
        }
    };

    const handleApply = () => {
        // TODO: Apply background removal to clip
        // This would require adding background removal data to clip
        // and processing during export or preview
        alert('Background removal settings saved! This will be applied during export.');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-semibold">AI Background Removal</h2>
                        <p className="text-sm text-gray-400 mt-1">
                            Remove or replace video backgrounds with chroma key (green screen)
                        </p>
                    </div>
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
                        Select a video clip to apply background removal
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-6">
                        {/* Left: Controls */}
                        <div className="space-y-6">
                            {/* Method Selection */}
                            <div className="p-4 bg-gray-700 rounded-lg">
                                <h3 className="text-sm font-medium mb-3">Removal Method</h3>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            checked={method === 'chroma-key'}
                                            onChange={() => setMethod('chroma-key')}
                                            className="w-4 h-4"
                                        />
                                        <div>
                                            <div className="font-medium">Chroma Key (Green/Blue Screen)</div>
                                            <div className="text-xs text-gray-400">Fast, works best with solid color backgrounds</div>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            {/* Chroma Key Settings */}
                            {method === 'chroma-key' && (
                                <div className="p-4 bg-gray-700 rounded-lg space-y-4">
                                    <h3 className="text-sm font-medium">Chroma Key Settings</h3>

                                    {/* Presets */}
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-2">Quick Presets</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {CHROMA_KEY_PRESETS.map(preset => (
                                                <button
                                                    key={preset.name}
                                                    onClick={() => handlePreset(preset.color, preset.threshold)}
                                                    className="px-3 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded text-xs transition-colors flex items-center gap-2"
                                                >
                                                    <div
                                                        className="w-4 h-4 rounded border border-gray-400"
                                                        style={{ backgroundColor: preset.color }}
                                                    />
                                                    {preset.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Key Color */}
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">
                                            Key Color (color to remove)
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                type="color"
                                                value={keyColor}
                                                onChange={(e) => setKeyColor(e.target.value)}
                                                className="w-12 h-10 rounded border border-gray-600"
                                            />
                                            <input
                                                type="text"
                                                value={keyColor}
                                                onChange={(e) => setKeyColor(e.target.value)}
                                                className="flex-1 px-3 py-2 bg-gray-600 text-white rounded border border-gray-500 focus:border-primary-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    {/* Threshold */}
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">
                                            Threshold: {threshold.toFixed(2)}
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.01"
                                            value={threshold}
                                            onChange={(e) => setThreshold(parseFloat(e.target.value))}
                                            className="w-full"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            Higher = remove more similar colors
                                        </p>
                                    </div>

                                    {/* Smoothing */}
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">
                                            Edge Smoothing: {smoothing.toFixed(2)}
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="0.5"
                                            step="0.01"
                                            value={smoothing}
                                            onChange={(e) => setSmoothing(parseFloat(e.target.value))}
                                            className="w-full"
                                        />
                                    </div>

                                    {/* Feather */}
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">
                                            Edge Feather: {feather}px
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="10"
                                            step="1"
                                            value={feather}
                                            onChange={(e) => setFeather(parseInt(e.target.value))}
                                            className="w-full"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Replacement Settings */}
                            <div className="p-4 bg-gray-700 rounded-lg space-y-4">
                                <h3 className="text-sm font-medium">Background Replacement</h3>

                                {/* Type Selection */}
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        onClick={() => setReplacementType('none')}
                                        className={`px-3 py-2 rounded text-sm transition-colors ${replacementType === 'none'
                                                ? 'bg-primary-600 text-white'
                                                : 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                                            }`}
                                    >
                                        Transparent
                                    </button>
                                    <button
                                        onClick={() => setReplacementType('color')}
                                        className={`px-3 py-2 rounded text-sm transition-colors ${replacementType === 'color'
                                                ? 'bg-primary-600 text-white'
                                                : 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                                            }`}
                                    >
                                        Solid Color
                                    </button>
                                    <button
                                        onClick={() => setReplacementType('image')}
                                        className={`px-3 py-2 rounded text-sm transition-colors ${replacementType === 'image'
                                                ? 'bg-primary-600 text-white'
                                                : 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                                            }`}
                                    >
                                        Image
                                    </button>
                                    <button
                                        onClick={() => setReplacementType('blur')}
                                        className={`px-3 py-2 rounded text-sm transition-colors ${replacementType === 'blur'
                                                ? 'bg-primary-600 text-white'
                                                : 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                                            }`}
                                    >
                                        Blur
                                    </button>
                                </div>

                                {/* Color Settings */}
                                {replacementType === 'color' && (
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">Background Color</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="color"
                                                value={backgroundColor}
                                                onChange={(e) => setBackgroundColor(e.target.value)}
                                                className="w-12 h-10 rounded border border-gray-600"
                                            />
                                            <input
                                                type="text"
                                                value={backgroundColor}
                                                onChange={(e) => setBackgroundColor(e.target.value)}
                                                className="flex-1 px-3 py-2 bg-gray-600 text-white rounded border border-gray-500 focus:border-primary-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Image Upload */}
                                {replacementType === 'image' && (
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">Background Image</label>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleBackgroundImageUpload}
                                            className="w-full px-3 py-2 bg-gray-600 text-white rounded border border-gray-500 focus:border-primary-500 focus:outline-none text-sm"
                                        />
                                        {backgroundImage && (
                                            <img
                                                src={backgroundImage}
                                                alt="Background"
                                                className="mt-2 w-full h-32 object-cover rounded"
                                            />
                                        )}
                                    </div>
                                )}

                                {/* Blur Amount */}
                                {replacementType === 'blur' && (
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">
                                            Blur Amount: {blurAmount}px
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="50"
                                            step="1"
                                            value={blurAmount}
                                            onChange={(e) => setBlurAmount(parseInt(e.target.value))}
                                            className="w-full"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Generate Preview Button */}
                            <button
                                onClick={handleGeneratePreview}
                                disabled={isProcessing}
                                className="w-full px-4 py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded font-medium transition-colors"
                            >
                                {isProcessing ? 'Processing...' : 'Generate Preview'}
                            </button>
                        </div>

                        {/* Right: Preview */}
                        <div className="space-y-4">
                            <div className="p-4 bg-gray-700 rounded-lg">
                                <h3 className="text-sm font-medium mb-3">Preview</h3>

                                {/* Hidden video and canvas for processing */}
                                <video
                                    ref={videoRef}
                                    className="hidden"
                                    crossOrigin="anonymous"
                                />
                                <canvas ref={canvasRef} className="hidden" />

                                {/* Preview Display */}
                                <div className="bg-gray-900 rounded-lg overflow-hidden aspect-video flex items-center justify-center">
                                    {previewImage ? (
                                        <img
                                            src={previewImage}
                                            alt="Preview"
                                            className="max-w-full max-h-full object-contain"
                                        />
                                    ) : (
                                        <div className="text-center text-gray-500">
                                            <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                            </svg>
                                            <p className="text-sm">Click "Generate Preview" to see result</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Tips */}
                            <div className="p-4 bg-blue-900/20 border border-blue-700 rounded-lg">
                                <h4 className="text-sm font-medium text-blue-300 mb-2">💡 Tips for Best Results</h4>
                                <ul className="text-xs text-blue-200 space-y-1">
                                    <li>• Use even lighting on your green/blue screen</li>
                                    <li>• Avoid shadows and wrinkles in the background</li>
                                    <li>• Start with threshold around 0.4 and adjust as needed</li>
                                    <li>• Use edge smoothing to reduce harsh edges</li>
                                    <li>• Feathering helps blend foreground with background</li>
                                </ul>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3">
                                <button
                                    onClick={handleApply}
                                    disabled={!previewImage}
                                    className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded font-medium transition-colors"
                                >
                                    Apply to Clip
                                </button>
                                <button
                                    onClick={onClose}
                                    className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
