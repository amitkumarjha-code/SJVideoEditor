import React, { useState, useCallback } from 'react';
import { MagicClipsService, HighlightClip, HighlightPreferences } from '../services/magicClipsService';

interface MagicClipsPanelProps {
    isOpen: boolean;
    onClose: () => void;
    onAddToTimeline?: (clips: any[]) => void;
}

export const MagicClipsPanel: React.FC<MagicClipsPanelProps> = ({
    isOpen,
    onClose,
    onAddToTimeline
}) => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [highlights, setHighlights] = useState<HighlightClip[]>([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);

    // Configuration state
    const [maxClips, setMaxClips] = useState(5);
    const [minDuration, setMinDuration] = useState(2);
    const [maxDuration, setMaxDuration] = useState(10);
    const [preferAudioPeaks, setPreferAudioPeaks] = useState(true);
    const [preferMotion, setPreferMotion] = useState(true);

    // Weight configuration
    const [sceneWeight, setSceneWeight] = useState(30);
    const [audioWeight, setAudioWeight] = useState(40);
    const [motionWeight, setMotionWeight] = useState(30);

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith('video/')) {
            setVideoFile(file);
            setHighlights([]);
            setError(null);
        } else {
            setError('Please select a valid video file');
        }
    }, []);

    const handleAnalyze = useCallback(async () => {
        if (!videoFile) return;

        setIsAnalyzing(true);
        setError(null);
        setProgress(0);

        try {
            const service = new MagicClipsService();
            const preferences: HighlightPreferences = {
                maxClips,
                minDuration,
                maxDuration,
                preferAudioPeaks,
                preferMotion,
                weights: {
                    sceneChange: sceneWeight / 100,
                    audioPeak: audioWeight / 100,
                    motion: motionWeight / 100
                }
            };

            const result = await service.generateHighlights(
                videoFile,
                preferences,
                (p: number) => setProgress(Math.round(p))
            );

            setHighlights(result);
            if (result.length === 0) {
                setError('No highlights detected. Try adjusting the settings.');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Analysis failed');
            console.error('Magic clips analysis error:', err);
        } finally {
            setIsAnalyzing(false);
        }
    }, [videoFile, maxClips, minDuration, maxDuration, preferAudioPeaks, preferMotion, sceneWeight, audioWeight, motionWeight]);

    const handleQuickPreview = useCallback(async () => {
        if (!videoFile) return;

        setIsAnalyzing(true);
        setError(null);
        setProgress(0);

        try {
            const service = new MagicClipsService();
            const preferences: HighlightPreferences = {
                maxClips: 3,
                minDuration,
                maxDuration,
                preferAudioPeaks,
                preferMotion,
                weights: {
                    sceneChange: sceneWeight / 100,
                    audioPeak: audioWeight / 100,
                    motion: motionWeight / 100
                }
            };

            const result = await service.quickAnalyze(
                videoFile,
                preferences,
                (p: number) => setProgress(Math.round(p))
            );

            setHighlights(result);
            if (result.length === 0) {
                setError('No highlights detected in preview. Try full analysis.');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Preview failed');
            console.error('Quick preview error:', err);
        } finally {
            setIsAnalyzing(false);
        }
    }, [videoFile, minDuration, maxDuration, preferAudioPeaks, preferMotion, sceneWeight, audioWeight, motionWeight]);

    const handleAddClipToTimeline = useCallback((clip: HighlightClip) => {
        if (!onAddToTimeline || !videoFile) return;

        const timelineClip = {
            id: `highlight-${Date.now()}-${Math.random()}`,
            file: videoFile,
            startTime: clip.startTime,
            endTime: clip.endTime,
            duration: clip.duration,
            type: 'video' as const,
            x: 0,
            y: 0,
            width: 640,
            height: 360,
            scale: 1,
            rotation: 0,
            opacity: 1
        };

        onAddToTimeline([timelineClip]);
    }, [videoFile, onAddToTimeline]);

    const handleAddAllToTimeline = useCallback(() => {
        if (!onAddToTimeline || !videoFile || highlights.length === 0) return;

        const service = new MagicClipsService();
        const timelineClips = service.exportToTimeline(highlights, videoFile);
        onAddToTimeline(timelineClips);
        onClose();
    }, [highlights, videoFile, onAddToTimeline, onClose]);

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        const ms = Math.floor((seconds % 1) * 10);
        return `${mins}:${secs.toString().padStart(2, '0')}.${ms}`;
    };

    const getScoreColor = (score: number): string => {
        if (score >= 80) return '#4ade80';
        if (score >= 60) return '#fbbf24';
        return '#f87171';
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: '#1e293b',
                borderRadius: '12px',
                padding: '24px',
                maxWidth: '900px',
                maxHeight: '90vh',
                width: '90%',
                overflow: 'auto',
                color: '#e2e8f0'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>🎬 Magic Clips</h2>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#94a3b8',
                            fontSize: '24px',
                            cursor: 'pointer',
                            padding: '4px 8px'
                        }}
                    >
                        ×
                    </button>
                </div>

                {/* File Selection */}
                <div style={{ marginBottom: '24px' }}>
                    <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        fontSize: '14px',
                        fontWeight: '500',
                        color: '#cbd5e1'
                    }}>
                        Select Video
                    </label>
                    <input
                        type="file"
                        accept="video/*"
                        onChange={handleFileSelect}
                        disabled={isAnalyzing}
                        style={{
                            width: '100%',
                            padding: '8px',
                            backgroundColor: '#334155',
                            border: '1px solid #475569',
                            borderRadius: '6px',
                            color: '#e2e8f0'
                        }}
                    />
                    {videoFile && (
                        <div style={{ marginTop: '8px', fontSize: '14px', color: '#94a3b8' }}>
                            Selected: {videoFile.name} ({(videoFile.size / 1024 / 1024).toFixed(2)} MB)
                        </div>
                    )}
                </div>

                {/* Configuration */}
                <div style={{
                    backgroundColor: '#334155',
                    borderRadius: '8px',
                    padding: '16px',
                    marginBottom: '24px'
                }}>
                    <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>Settings</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px' }}>
                                Max Clips
                            </label>
                            <input
                                type="number"
                                min="1"
                                max="20"
                                value={maxClips}
                                onChange={(e) => setMaxClips(parseInt(e.target.value))}
                                disabled={isAnalyzing}
                                style={{
                                    width: '100%',
                                    padding: '6px',
                                    backgroundColor: '#1e293b',
                                    border: '1px solid #475569',
                                    borderRadius: '4px',
                                    color: '#e2e8f0'
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px' }}>
                                Min Duration (s)
                            </label>
                            <input
                                type="number"
                                min="1"
                                max="10"
                                value={minDuration}
                                onChange={(e) => setMinDuration(parseInt(e.target.value))}
                                disabled={isAnalyzing}
                                style={{
                                    width: '100%',
                                    padding: '6px',
                                    backgroundColor: '#1e293b',
                                    border: '1px solid #475569',
                                    borderRadius: '4px',
                                    color: '#e2e8f0'
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px' }}>
                                Max Duration (s)
                            </label>
                            <input
                                type="number"
                                min="5"
                                max="60"
                                value={maxDuration}
                                onChange={(e) => setMaxDuration(parseInt(e.target.value))}
                                disabled={isAnalyzing}
                                style={{
                                    width: '100%',
                                    padding: '6px',
                                    backgroundColor: '#1e293b',
                                    border: '1px solid #475569',
                                    borderRadius: '4px',
                                    color: '#e2e8f0'
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px' }}>
                                Scene Weight ({sceneWeight}%)
                            </label>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={sceneWeight}
                                onChange={(e) => setSceneWeight(parseInt(e.target.value))}
                                disabled={isAnalyzing}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px' }}>
                                Audio Weight ({audioWeight}%)
                            </label>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={audioWeight}
                                onChange={(e) => setAudioWeight(parseInt(e.target.value))}
                                disabled={isAnalyzing}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px' }}>
                                Motion Weight ({motionWeight}%)
                            </label>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={motionWeight}
                                onChange={(e) => setMotionWeight(parseInt(e.target.value))}
                                disabled={isAnalyzing}
                                style={{ width: '100%' }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '16px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '14px', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={preferAudioPeaks}
                                onChange={(e) => setPreferAudioPeaks(e.target.checked)}
                                disabled={isAnalyzing}
                                style={{ marginRight: '8px' }}
                            />
                            Prefer Audio Peaks
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', fontSize: '14px', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={preferMotion}
                                onChange={(e) => setPreferMotion(e.target.checked)}
                                disabled={isAnalyzing}
                                style={{ marginRight: '8px' }}
                            />
                            Prefer High Motion
                        </label>
                    </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                    <button
                        onClick={handleQuickPreview}
                        disabled={!videoFile || isAnalyzing}
                        style={{
                            flex: 1,
                            padding: '12px 24px',
                            backgroundColor: '#3b82f6',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: !videoFile || isAnalyzing ? 'not-allowed' : 'pointer',
                            opacity: !videoFile || isAnalyzing ? 0.5 : 1
                        }}
                    >
                        ⚡ Quick Preview (3 clips)
                    </button>
                    <button
                        onClick={handleAnalyze}
                        disabled={!videoFile || isAnalyzing}
                        style={{
                            flex: 1,
                            padding: '12px 24px',
                            backgroundColor: '#8b5cf6',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: !videoFile || isAnalyzing ? 'not-allowed' : 'pointer',
                            opacity: !videoFile || isAnalyzing ? 0.5 : 1
                        }}
                    >
                        🔍 Full Analysis
                    </button>
                </div>

                {/* Progress Bar */}
                {isAnalyzing && (
                    <div style={{ marginBottom: '24px' }}>
                        <div style={{
                            width: '100%',
                            height: '8px',
                            backgroundColor: '#334155',
                            borderRadius: '4px',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                width: `${progress}%`,
                                height: '100%',
                                backgroundColor: '#8b5cf6',
                                transition: 'width 0.3s'
                            }} />
                        </div>
                        <div style={{ marginTop: '8px', fontSize: '14px', color: '#cbd5e1', textAlign: 'center' }}>
                            Analyzing... {progress}%
                        </div>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div style={{
                        padding: '12px',
                        backgroundColor: '#7f1d1d',
                        border: '1px solid #dc2626',
                        borderRadius: '6px',
                        marginBottom: '24px',
                        fontSize: '14px',
                        color: '#fca5a5'
                    }}>
                        ⚠️ {error}
                    </div>
                )}

                {/* Results */}
                {highlights.length > 0 && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
                                Highlights ({highlights.length})
                            </h3>
                            <button
                                onClick={handleAddAllToTimeline}
                                style={{
                                    padding: '8px 16px',
                                    backgroundColor: '#10b981',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                }}
                            >
                                ➕ Add All to Timeline
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {highlights.map((clip, index) => (
                                <div
                                    key={index}
                                    style={{
                                        backgroundColor: '#334155',
                                        borderRadius: '8px',
                                        padding: '16px',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}
                                >
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                            <div style={{
                                                fontSize: '20px',
                                                fontWeight: 'bold',
                                                color: getScoreColor(clip.score)
                                            }}>
                                                {clip.score}
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '14px', fontWeight: '600', color: '#e2e8f0' }}>
                                                    Clip #{index + 1}
                                                </div>
                                                <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                                                    {formatTime(clip.startTime)} → {formatTime(clip.endTime)} ({clip.duration.toFixed(1)}s)
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{ fontSize: '13px', color: '#cbd5e1', marginBottom: '8px' }}>
                                            {clip.reason}
                                        </div>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', fontSize: '11px' }}>
                                            {clip.features.hasSceneChange && (
                                                <span style={{
                                                    padding: '2px 8px',
                                                    backgroundColor: '#1e293b',
                                                    borderRadius: '4px',
                                                    color: '#94a3b8'
                                                }}>
                                                    🎬 Scene Change
                                                </span>
                                            )}
                                            {clip.features.hasAudioPeak && (
                                                <span style={{
                                                    padding: '2px 8px',
                                                    backgroundColor: '#1e293b',
                                                    borderRadius: '4px',
                                                    color: '#94a3b8'
                                                }}>
                                                    🔊 Audio Peak
                                                </span>
                                            )}
                                            {clip.features.hasHighMotion && (
                                                <span style={{
                                                    padding: '2px 8px',
                                                    backgroundColor: '#1e293b',
                                                    borderRadius: '4px',
                                                    color: '#94a3b8'
                                                }}>
                                                    💨 High Motion
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleAddClipToTimeline(clip)}
                                        style={{
                                            padding: '8px 16px',
                                            backgroundColor: '#059669',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '6px',
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            cursor: 'pointer',
                                            marginLeft: '16px',
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        Add to Timeline
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Empty State */}
                {!isAnalyzing && highlights.length === 0 && !error && videoFile && (
                    <div style={{
                        textAlign: 'center',
                        padding: '48px',
                        color: '#94a3b8',
                        fontSize: '14px'
                    }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎬</div>
                        <div>Select a video and click analyze to detect highlights</div>
                    </div>
                )}
            </div>
        </div>
    );
};
