import React, { useState } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { useMediaStore } from '../../stores/mediaStore';
import { whisperService } from '../../services/whisperService';
import { CaptionTrack, DEFAULT_CAPTION_STYLE } from '../../types/caption';
import { generateId } from '../../utils/helpers';

interface CaptionPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export const CaptionPanel: React.FC<CaptionPanelProps> = ({ isOpen, onClose }) => {
    const { timeline, addCaptionTrack, removeCaptionTrack, toggleCaptionTrack } = useTimelineStore();
    const { mediaItems } = useMediaStore();

    const [isGenerating, setIsGenerating] = useState(false);
    const [progress, setProgress] = useState('');
    const [selectedMediaId, setSelectedMediaId] = useState('');
    const [apiKey, setApiKey] = useState(whisperService.getApiKey() || '');
    const [showApiKeyInput, setShowApiKeyInput] = useState(!whisperService.getApiKey());
    const [language, setLanguage] = useState('');
    const [selectedCaptionId, setSelectedCaptionId] = useState<string | null>(null);

    if (!isOpen) return null;

    const videoAndAudioItems = mediaItems.filter(item =>
        item.type === 'video' || item.type === 'audio'
    );

    const handleSaveApiKey = () => {
        if (apiKey.trim()) {
            whisperService.setApiKey(apiKey.trim());
            setShowApiKeyInput(false);
        }
    };

    const handleGenerateCaptions = async () => {
        if (!selectedMediaId) {
            alert('Please select a media file first');
            return;
        }

        if (!whisperService.getApiKey()) {
            alert('Please configure your OpenAI API key first');
            setShowApiKeyInput(true);
            return;
        }

        const mediaItem = mediaItems.find(m => m.id === selectedMediaId);
        if (!mediaItem || !mediaItem.blob) {
            alert('Media file not found');
            return;
        }

        try {
            setIsGenerating(true);
            setProgress('Preparing audio...');

            const file = new File([mediaItem.blob], mediaItem.name, {
                type: mediaItem.blob.type
            });

            setProgress('Transcribing with Whisper API...');

            const response = await whisperService.transcribe(file, {
                language: language || undefined,
                responseFormat: 'verbose_json'
            });

            setProgress('Processing captions...');

            let segments = whisperService.convertToCaptionSegments(response);

            // Split long segments for better readability
            segments = whisperService.splitLongSegments(segments, 5, 10);

            const newCaptionTrack: CaptionTrack = {
                id: generateId(),
                name: `Captions - ${mediaItem.name}`,
                language: response.language || language || 'en',
                segments,
                style: { ...DEFAULT_CAPTION_STYLE },
                enabled: true,
                createdAt: Date.now(),
                source: 'whisper'
            };

            addCaptionTrack(newCaptionTrack);
            setProgress('Captions generated successfully!');

            setTimeout(() => {
                setIsGenerating(false);
                setProgress('');
            }, 2000);

        } catch (error) {
            console.error('Caption generation error:', error);
            alert(error instanceof Error ? error.message : 'Failed to generate captions');
            setIsGenerating(false);
            setProgress('');
        }
    };

    const handleImportSRT = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            setProgress('Importing SRT file...');
            const segments = await whisperService.importFromSRT(file);

            const newCaptionTrack: CaptionTrack = {
                id: generateId(),
                name: file.name.replace('.srt', ''),
                language: 'en',
                segments,
                style: { ...DEFAULT_CAPTION_STYLE },
                enabled: true,
                createdAt: Date.now(),
                source: 'imported'
            };

            addCaptionTrack(newCaptionTrack);
            setProgress('SRT imported successfully!');

            setTimeout(() => {
                setProgress('');
            }, 2000);

        } catch (error) {
            console.error('SRT import error:', error);
            alert('Failed to import SRT file');
            setProgress('');
        }
    };

    const handleExportSRT = (captionTrack: CaptionTrack) => {
        const srt = whisperService.exportToSRT(captionTrack.segments);
        const blob = new Blob([srt], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${captionTrack.name}.srt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleExportVTT = (captionTrack: CaptionTrack) => {
        const vtt = whisperService.exportToVTT(captionTrack.segments);
        const blob = new Blob([vtt], { type: 'text/vtt' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${captionTrack.name}.vtt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">AI Auto-Captioning</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* API Key Configuration */}
                {showApiKeyInput ? (
                    <div className="mb-6 p-4 bg-gray-700 rounded-lg">
                        <h3 className="text-sm font-medium mb-3">OpenAI API Configuration</h3>
                        <p className="text-xs text-gray-400 mb-3">
                            Enter your OpenAI API key to use Whisper for automatic transcription.
                            Get your API key from <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:underline">OpenAI Platform</a>
                        </p>
                        <div className="flex gap-2">
                            <input
                                type="password"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="sk-..."
                                className="flex-1 px-3 py-2 bg-gray-600 text-white rounded border border-gray-500 focus:border-primary-500 focus:outline-none"
                            />
                            <button
                                onClick={handleSaveApiKey}
                                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded transition-colors"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="mb-4 flex items-center justify-between text-sm">
                        <span className="text-gray-400">✓ API Key configured</span>
                        <button
                            onClick={() => setShowApiKeyInput(true)}
                            className="text-primary-400 hover:underline"
                        >
                            Change API Key
                        </button>
                    </div>
                )}

                {/* Generate Captions Section */}
                <div className="mb-6 p-4 bg-gray-700 rounded-lg">
                    <h3 className="text-sm font-medium mb-3">Generate Captions from Audio</h3>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">Select Media File</label>
                            <select
                                value={selectedMediaId}
                                onChange={(e) => setSelectedMediaId(e.target.value)}
                                className="w-full px-3 py-2 bg-gray-600 text-white rounded border border-gray-500 focus:border-primary-500 focus:outline-none"
                                disabled={isGenerating}
                            >
                                <option value="">Choose a video or audio file...</option>
                                {videoAndAudioItems.map(item => (
                                    <option key={item.id} value={item.id}>
                                        {item.name} ({item.type})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs text-gray-400 mb-1">
                                Language (optional - auto-detect if empty)
                            </label>
                            <input
                                type="text"
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                placeholder="en, es, fr, de, etc."
                                className="w-full px-3 py-2 bg-gray-600 text-white rounded border border-gray-500 focus:border-primary-500 focus:outline-none"
                                disabled={isGenerating}
                            />
                        </div>

                        <button
                            onClick={handleGenerateCaptions}
                            disabled={isGenerating || !selectedMediaId}
                            className="w-full px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded transition-colors flex items-center justify-center gap-2"
                        >
                            {isGenerating ? (
                                <>
                                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    {progress}
                                </>
                            ) : (
                                <>
                                    <span>🤖</span>
                                    Generate Captions with AI
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Import SRT Section */}
                <div className="mb-6 p-4 bg-gray-700 rounded-lg">
                    <h3 className="text-sm font-medium mb-3">Import Existing Captions</h3>
                    <label className="block">
                        <input
                            type="file"
                            accept=".srt"
                            onChange={handleImportSRT}
                            className="hidden"
                        />
                        <span className="w-full px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded transition-colors flex items-center justify-center gap-2 cursor-pointer">
                            <span>📄</span>
                            Import SRT File
                        </span>
                    </label>
                </div>

                {/* Caption Tracks List */}
                {timeline.captions.length > 0 && (
                    <div className="space-y-3">
                        <h3 className="text-sm font-medium">Caption Tracks ({timeline.captions.length})</h3>
                        {timeline.captions.map(captionTrack => (
                            <div
                                key={captionTrack.id}
                                className="p-4 bg-gray-700 rounded-lg border border-gray-600"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="font-medium">{captionTrack.name}</h4>
                                            <span className={`text-xs px-2 py-0.5 rounded ${captionTrack.source === 'whisper' ? 'bg-primary-600/30 text-primary-300' :
                                                    captionTrack.source === 'manual' ? 'bg-blue-600/30 text-blue-300' :
                                                        'bg-gray-600/30 text-gray-300'
                                                }`}>
                                                {captionTrack.source}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-400">
                                            Language: {captionTrack.language} • {captionTrack.segments.length} segments
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => toggleCaptionTrack(captionTrack.id)}
                                        className={`px-3 py-1 rounded text-xs transition-colors ${captionTrack.enabled
                                                ? 'bg-primary-600 hover:bg-primary-700 text-white'
                                                : 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                                            }`}
                                    >
                                        {captionTrack.enabled ? 'Enabled' : 'Disabled'}
                                    </button>
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setSelectedCaptionId(
                                            selectedCaptionId === captionTrack.id ? null : captionTrack.id
                                        )}
                                        className="flex-1 px-3 py-1.5 bg-gray-600 hover:bg-gray-500 text-white rounded text-xs transition-colors"
                                    >
                                        {selectedCaptionId === captionTrack.id ? 'Hide' : 'View'} Segments
                                    </button>
                                    <button
                                        onClick={() => handleExportSRT(captionTrack)}
                                        className="px-3 py-1.5 bg-gray-600 hover:bg-gray-500 text-white rounded text-xs transition-colors"
                                    >
                                        Export SRT
                                    </button>
                                    <button
                                        onClick={() => handleExportVTT(captionTrack)}
                                        className="px-3 py-1.5 bg-gray-600 hover:bg-gray-500 text-white rounded text-xs transition-colors"
                                    >
                                        Export VTT
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (confirm('Delete this caption track?')) {
                                                removeCaptionTrack(captionTrack.id);
                                                if (selectedCaptionId === captionTrack.id) {
                                                    setSelectedCaptionId(null);
                                                }
                                            }
                                        }}
                                        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs transition-colors"
                                    >
                                        Delete
                                    </button>
                                </div>

                                {/* Segment Preview */}
                                {selectedCaptionId === captionTrack.id && (
                                    <div className="mt-3 pt-3 border-t border-gray-600 max-h-60 overflow-y-auto">
                                        <p className="text-xs text-gray-400 mb-2">Caption Segments:</p>
                                        <div className="space-y-2">
                                            {captionTrack.segments.map((segment, index) => (
                                                <div key={segment.id} className="p-2 bg-gray-800 rounded text-xs">
                                                    <div className="flex justify-between text-gray-400 mb-1">
                                                        <span>#{index + 1}</span>
                                                        <span>
                                                            {segment.start.toFixed(2)}s - {segment.end.toFixed(2)}s
                                                        </span>
                                                    </div>
                                                    <p className="text-white">{segment.text}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {timeline.captions.length === 0 && !isGenerating && (
                    <div className="text-center py-8 text-gray-400">
                        <p className="mb-2">No caption tracks yet</p>
                        <p className="text-xs">Generate captions from audio or import an SRT file</p>
                    </div>
                )}
            </div>
        </div>
    );
};
