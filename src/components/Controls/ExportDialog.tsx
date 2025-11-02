import React, { useState } from 'react';
import { useEditorStore } from '../../stores/editorStore';
import { useTimelineStore } from '../../stores/timelineStore';
import { useMediaStore } from '../../stores/mediaStore';
import { useNotification } from '../../contexts/NotificationContext';
import { ffmpegService } from '../../services/ffmpegService';
import { ExportSettings } from '../../types/export';

interface ExportDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

export const ExportDialog: React.FC<ExportDialogProps> = ({ isOpen, onClose }) => {
    const { exportSettings, setExportSettings, setExportProgress, exportProgress } = useEditorStore();
    const { timeline } = useTimelineStore();
    const { mediaItems } = useMediaStore();
    const { showSuccess, showError } = useNotification();
    const [localSettings, setLocalSettings] = useState<ExportSettings>(exportSettings);
    const [isExporting, setIsExporting] = useState(false);
    const [exportError, setExportError] = useState<string | null>(null);
    const [estimatedSize, setEstimatedSize] = useState<number>(0);
    const [exportFolder, setExportFolder] = useState<string>('');

    // Calculate estimated file size based on settings
    React.useEffect(() => {
        if (!isOpen) return;

        const calculateSize = () => {
            const duration = timeline.duration;
            let bitrate = 5000; // Default bitrate in kbps

            // Adjust bitrate based on quality
            switch (localSettings.quality) {
                case 'low':
                    bitrate = 2000;
                    break;
                case 'medium':
                    bitrate = 5000;
                    break;
                case 'high':
                    bitrate = 8000;
                    break;
                case 'original':
                    bitrate = 12000;
                    break;
            }

            // Adjust based on resolution
            switch (localSettings.resolution) {
                case '480p':
                    bitrate *= 0.5;
                    break;
                case '720p':
                    bitrate *= 0.75;
                    break;
                case '1080p':
                    bitrate *= 1.0;
                    break;
                case '4K':
                    bitrate *= 2.5;
                    break;
                case 'original':
                    bitrate *= 1.2;
                    break;
            }

            // Calculate size in MB
            const sizeInMB = (duration * bitrate) / 8 / 1024;
            setEstimatedSize(Math.round(sizeInMB * 10) / 10);
        };

        calculateSize();
    }, [localSettings.quality, localSettings.resolution, localSettings.fps, localSettings.format, timeline.duration, isOpen]);

    if (!isOpen) return null;

    const handleExport = async () => {
        setExportSettings(localSettings);
        setIsExporting(true);
        setExportError(null);
        setExportProgress({ progress: 0, currentTime: 0, status: 'processing' });

        try {
            // Check if timeline has any clips
            const totalClips = timeline.tracks.reduce((sum, track) => sum + track.clips.length, 0);
            if (totalClips === 0) {
                throw new Error('No clips in timeline to export');
            }

            // Create a map of media IDs to blobs
            const mediaBlobs = new Map<string, Blob>();
            mediaItems.forEach(item => {
                if (item.blob) {
                    mediaBlobs.set(item.id, item.blob);
                }
            });

            // Show initial progress
            setExportProgress({
                progress: 5,
                currentTime: 0,
                status: 'processing'
            });

            // Export the video with timeout protection
            const exportPromise = ffmpegService.exportVideo(
                timeline,
                mediaBlobs,
                localSettings,
                (progress) => {
                    setExportProgress({
                        progress,
                        currentTime: timeline.duration * (progress / 100),
                        status: 'processing'
                    });
                }
            );

            // Add timeout (5 minutes max)
            const timeoutPromise = new Promise<never>((_, reject) => {
                setTimeout(() => reject(new Error('Export timeout - process took too long')), 300000);
            });

            const outputBlob = await Promise.race([exportPromise, timeoutPromise]);

            // Choose download location if File System Access API is available
            let fileHandle;
            if ('showSaveFilePicker' in window) {
                try {
                    fileHandle = await (window as any).showSaveFilePicker({
                        suggestedName: `video_export_${Date.now()}.${localSettings.format}`,
                        types: [{
                            description: 'Video Files',
                            accept: {
                                'video/*': [`.${localSettings.format}`]
                            }
                        }]
                    });
                    const writable = await fileHandle.createWritable();
                    await writable.write(outputBlob);
                    await writable.close();
                } catch (err) {
                    // User cancelled or API not available, fall back to download
                    if ((err as Error).name !== 'AbortError') {
                        throw err;
                    }
                    // Fallback to regular download
                    const url = URL.createObjectURL(outputBlob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `video_export_${Date.now()}.${localSettings.format}`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                }
            } else {
                // Fallback: Regular download
                const url = URL.createObjectURL(outputBlob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `video_export_${Date.now()}.${localSettings.format}`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }

            setExportProgress({ progress: 100, currentTime: timeline.duration, status: 'completed' });
            showSuccess('Video exported successfully!');
            setTimeout(() => {
                onClose();
                setIsExporting(false);
                setExportProgress({ progress: 0, currentTime: 0, status: 'idle' });
            }, 1000);
        } catch (error) {
            console.error('Export failed:', error);
            const errorMessage = error instanceof Error ? error.message : 'Export failed';
            setExportError(errorMessage);
            showError(`Export failed: ${errorMessage}`);
            setIsExporting(false);
            setExportProgress({
                progress: 0,
                currentTime: 0,
                status: 'error',
                error: error instanceof Error ? error.message : 'Export failed'
            });
        }
    };

    const resolutionOptions = [
        { value: 'original', label: 'Original (No Change)' },
        { value: '480p', label: '480p (854×480)' },
        { value: '720p', label: '720p (1280×720)' },
        { value: '1080p', label: '1080p (1920×1080)' },
        { value: '4K', label: '4K (3840×2160)' },
    ];

    const fpsOptions = [24, 30, 60];
    const formatOptions = [
        { value: 'mp4', label: 'MP4 (H.264)' },
        { value: 'webm', label: 'WebM (VP9)' },
    ];
    const qualityOptions = [
        { value: 'original', label: 'Original (No Re-encode)' },
        { value: 'low', label: 'Low (Faster, Smaller File)' },
        { value: 'medium', label: 'Medium (Balanced)' },
        { value: 'high', label: 'High (Best Quality, Larger File)' },
    ];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl mx-4">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-700">
                    <h2 className="text-2xl font-bold text-white">Export Video</h2>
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
                    {/* Project Info */}
                    <div className="bg-gray-900 rounded-lg p-4">
                        <h3 className="text-sm font-medium text-gray-400 mb-2">Project Information</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-400">Duration:</span>
                                <span className="text-white ml-2">{timeline.duration.toFixed(2)}s</span>
                            </div>
                            <div>
                                <span className="text-gray-400">Tracks:</span>
                                <span className="text-white ml-2">{timeline.tracks.length}</span>
                            </div>
                            <div>
                                <span className="text-gray-400">Total Clips:</span>
                                <span className="text-white ml-2">
                                    {timeline.tracks.reduce((sum, track) => sum + track.clips.length, 0)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Export Settings */}
                    <div className="space-y-4">
                        {/* Resolution */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Resolution
                            </label>
                            <select
                                value={localSettings.resolution}
                                onChange={(e) => setLocalSettings({
                                    ...localSettings,
                                    resolution: e.target.value as any
                                })}
                                className="w-full bg-gray-900 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-primary-500 focus:outline-none"
                            >
                                {resolutionOptions.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* FPS */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Frame Rate
                            </label>
                            <div className="flex gap-2">
                                {fpsOptions.map(fps => (
                                    <button
                                        key={fps}
                                        onClick={() => setLocalSettings({ ...localSettings, fps: fps as any })}
                                        className={`flex-1 py-2 px-4 rounded-lg border transition-colors ${localSettings.fps === fps
                                            ? 'bg-primary-600 border-primary-600 text-white'
                                            : 'bg-gray-900 border-gray-700 text-gray-300 hover:border-gray-600'
                                            }`}
                                    >
                                        {fps} FPS
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Format */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Format
                            </label>
                            <select
                                value={localSettings.format}
                                onChange={(e) => setLocalSettings({
                                    ...localSettings,
                                    format: e.target.value as any
                                })}
                                className="w-full bg-gray-900 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-primary-500 focus:outline-none"
                            >
                                {formatOptions.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Quality */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Quality
                            </label>
                            <select
                                value={localSettings.quality}
                                onChange={(e) => setLocalSettings({
                                    ...localSettings,
                                    quality: e.target.value as any
                                })}
                                className="w-full bg-gray-900 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-primary-500 focus:outline-none"
                            >
                                {qualityOptions.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Estimated Size */}
                    <div className="bg-primary-900 bg-opacity-20 border border-primary-700 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-primary-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="text-sm font-medium">
                                    Estimated size: ~{estimatedSize} MB
                                </span>
                            </div>
                            {exportFolder && (
                                <span className="text-xs text-gray-400 truncate max-w-xs" title={exportFolder}>
                                    {exportFolder}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Export Progress */}
                    {isExporting && (
                        <div className="bg-gray-900 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-gray-300">Exporting...</span>
                                <span className="text-sm font-medium text-primary-400">
                                    {exportProgress.progress}%
                                </span>
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-2">
                                <div
                                    className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${exportProgress.progress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Export Error */}
                    {exportError && (
                        <div className="bg-red-900 bg-opacity-20 border border-red-700 rounded-lg p-4">
                            <div className="flex items-center gap-2 text-red-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="text-sm font-medium">{exportError}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-700">
                    <button
                        onClick={onClose}
                        disabled={isExporting}
                        className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleExport}
                        disabled={isExporting}
                        className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isExporting ? (
                            <>
                                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Exporting...
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                Export Video
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};
