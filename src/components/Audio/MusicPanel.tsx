import React, { useState } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { useMediaStore } from '../../stores/mediaStore';

interface MusicPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export const MusicPanel: React.FC<MusicPanelProps> = ({ isOpen, onClose }) => {
    const { timeline, addClip } = useTimelineStore();
    const { mediaItems } = useMediaStore();
    const [selectedMusicId, setSelectedMusicId] = useState<string>('');
    const [musicSettings, setMusicSettings] = useState({
        volume: 0.3, // 30% volume for background music
        fadeIn: 2,
        fadeOut: 2,
        enableDucking: true,
        duckingAmount: 0.5, // Reduce to 50% during dialogue
        loopToFill: true, // Loop music to fill video duration
    });

    if (!isOpen) return null;

    // Get audio files from media library
    const audioFiles = mediaItems.filter(item => item.type === 'audio');

    // Get music track (create if doesn't exist)
    let musicTrack = timeline.tracks.find(t => t.name === 'Background Music');
    const musicTrackId = musicTrack?.id || '';

    const handleAddMusic = () => {
        if (!selectedMusicId || !musicTrackId) return;

        const mediaItem = mediaItems.find(m => m.id === selectedMusicId);
        if (!mediaItem) return;

        const newClip = {
            id: `music-${Date.now()}`,
            mediaId: selectedMusicId,
            trackId: musicTrackId,
            trackType: 'audio' as const,
            startTime: 0,
            duration: Math.min(mediaItem.duration, timeline.duration || 60),
            trimStart: 0,
            trimEnd: mediaItem.duration,
            audioEnabled: true,
            volume: musicSettings.volume,
            fadeIn: musicSettings.fadeIn,
            fadeOut: musicSettings.fadeOut,
            effects: [],
            textOverlays: [],
            pipOverlays: [],
        };

        addClip(newClip);
        setSelectedMusicId('');
    };

    const musicClips = timeline.tracks
        .find(t => t.name === 'Background Music')
        ?.clips || [];

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${String(secs).padStart(2, '0')}`;
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 w-full max-w-4xl max-h-[85vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-semibold text-white">Background Music</h2>
                        <p className="text-sm text-gray-400 mt-1">
                            Add background music to your video with automatic audio ducking
                        </p>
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

                <div className="flex-1 overflow-y-auto space-y-6">
                    {/* Music Library */}
                    <div>
                        <h3 className="text-lg font-medium text-white mb-3">Select Music</h3>
                        {audioFiles.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                                </svg>
                                <p className="text-lg font-medium mb-2">No audio files uploaded</p>
                                <p className="text-sm">Upload audio files to use as background music</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-3">
                                {audioFiles.map((audio) => (
                                    <button
                                        key={audio.id}
                                        onClick={() => setSelectedMusicId(audio.id)}
                                        className={`p-4 rounded-lg border-2 transition-all text-left ${selectedMusicId === audio.id
                                            ? 'border-primary-500 bg-primary-500/10'
                                            : 'border-gray-700 bg-gray-900 hover:border-gray-600'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded bg-green-500/20 flex items-center justify-center flex-shrink-0">
                                                <svg className="w-6 h-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                                                </svg>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="font-medium text-white truncate">{audio.name}</div>
                                                <div className="text-sm text-gray-400">{formatTime(audio.duration)}</div>
                                            </div>
                                            {selectedMusicId === audio.id && (
                                                <svg className="w-5 h-5 text-primary-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                </svg>
                                            )}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Music Settings */}
                    {selectedMusicId && (
                        <div className="p-4 bg-gray-900 rounded-lg space-y-4">
                            <h3 className="text-lg font-medium text-white mb-3">Music Settings</h3>

                            {/* Volume */}
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                    Background Volume: {Math.round(musicSettings.volume * 100)}%
                                </label>
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.05"
                                    value={musicSettings.volume}
                                    onChange={(e) => setMusicSettings({ ...musicSettings, volume: parseFloat(e.target.value) })}
                                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                                />
                                <div className="flex justify-between text-xs text-gray-500 mt-1">
                                    <span>Quiet</span>
                                    <span>Loud</span>
                                </div>
                            </div>

                            {/* Fade In/Out */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">
                                        Fade In: {musicSettings.fadeIn}s
                                    </label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="10"
                                        step="0.5"
                                        value={musicSettings.fadeIn}
                                        onChange={(e) => setMusicSettings({ ...musicSettings, fadeIn: parseFloat(e.target.value) })}
                                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">
                                        Fade Out: {musicSettings.fadeOut}s
                                    </label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="10"
                                        step="0.5"
                                        value={musicSettings.fadeOut}
                                        onChange={(e) => setMusicSettings({ ...musicSettings, fadeOut: parseFloat(e.target.value) })}
                                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                                    />
                                </div>
                            </div>

                            {/* Loop to Fill Video */}
                            <div className="border-t border-gray-700 pt-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="text-sm font-medium text-white">Loop to Fill Video</h4>
                                        <p className="text-xs text-gray-400 mt-1">
                                            Automatically loop music to match video duration
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setMusicSettings({ ...musicSettings, loopToFill: !musicSettings.loopToFill })}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${musicSettings.loopToFill ? 'bg-primary-600' : 'bg-gray-700'
                                            }`}
                                    >
                                        <span
                                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${musicSettings.loopToFill ? 'translate-x-6' : 'translate-x-1'
                                                }`}
                                        />
                                    </button>
                                </div>
                            </div>

                            {/* Audio Ducking */}
                            <div className="border-t border-gray-700 pt-4">
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <h4 className="text-sm font-medium text-white">Audio Ducking</h4>
                                        <p className="text-xs text-gray-400 mt-1">
                                            Automatically reduce music volume during dialogue
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setMusicSettings({ ...musicSettings, enableDucking: !musicSettings.enableDucking })}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${musicSettings.enableDucking ? 'bg-primary-600' : 'bg-gray-700'
                                            }`}
                                    >
                                        <span
                                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${musicSettings.enableDucking ? 'translate-x-6' : 'translate-x-1'
                                                }`}
                                        />
                                    </button>
                                </div>

                                {musicSettings.enableDucking && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">
                                            Ducking Amount: {Math.round(musicSettings.duckingAmount * 100)}%
                                        </label>
                                        <input
                                            type="range"
                                            min="0.1"
                                            max="0.9"
                                            step="0.1"
                                            value={musicSettings.duckingAmount}
                                            onChange={(e) => setMusicSettings({ ...musicSettings, duckingAmount: parseFloat(e.target.value) })}
                                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            Music will be reduced to {Math.round((1 - musicSettings.duckingAmount) * 100)}% volume during dialogue
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Add Button */}
                            <button
                                onClick={handleAddMusic}
                                disabled={!musicTrackId}
                                className="w-full px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Add to Background Music Track
                            </button>
                        </div>
                    )}

                    {/* Current Music Clips */}
                    {musicClips.length > 0 && (
                        <div>
                            <h3 className="text-lg font-medium text-white mb-3">
                                Current Background Music ({musicClips.length})
                            </h3>
                            <div className="space-y-2">
                                {musicClips.map((clip) => {
                                    const media = mediaItems.find(m => m.id === clip.mediaId);
                                    return (
                                        <div
                                            key={clip.id}
                                            className="p-4 bg-gray-900 rounded-lg flex items-center justify-between"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded bg-green-500/20 flex items-center justify-center">
                                                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                                        <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <div className="font-medium text-white">{media?.name}</div>
                                                    <div className="text-sm text-gray-400">
                                                        {formatTime(clip.startTime)} - {formatTime(clip.startTime + clip.duration)} · Volume: {Math.round(clip.volume * 100)}%
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-500">
                                                    {clip.fadeIn && clip.fadeIn > 0 && `↗${clip.fadeIn}s`}
                                                    {clip.fadeIn && clip.fadeOut && clip.fadeIn > 0 && clip.fadeOut > 0 && ' · '}
                                                    {clip.fadeOut && clip.fadeOut > 0 && `↘${clip.fadeOut}s`}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="mt-6 pt-4 border-t border-gray-700 flex items-center justify-between">
                    <div className="text-sm text-gray-400">
                        💡 Tip: Background music automatically loops and fades out at video end
                    </div>
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};
