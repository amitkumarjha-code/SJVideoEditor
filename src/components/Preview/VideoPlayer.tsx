import React, { useRef, useEffect, useState } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { useMediaStore } from '../../stores/mediaStore';
import { FilterEffect } from '../../types/timeline';
import { effectsToCSSFilter } from '../../utils/effectUtils';
import { VolumeMeter } from '../Audio/VolumeMeter';
import { CaptionOverlay } from './CaptionOverlay';

export const VideoPlayer: React.FC = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationFrameRef = useRef<number>();
    const { timeline, setCurrentTime, isPlaying, setPlaying } = useTimelineStore();
    const { mediaItems } = useMediaStore();
    const [currentClipUrl, setCurrentClipUrl] = useState<string>('');
    const [currentEffects, setCurrentEffects] = useState<FilterEffect[]>([]);
    const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
    const [volume, setVolume] = useState<number>(1);
    const [isMuted, setIsMuted] = useState<boolean>(false);

    useEffect(() => {
        // Find the video clip at current time
        for (const track of timeline.tracks) {
            if (track.type === 'video') {
                const clip = track.clips.find(
                    c => timeline.currentTime >= c.startTime &&
                        timeline.currentTime < c.startTime + c.duration
                );

                if (clip) {
                    const media = mediaItems.find(m => m.id === clip.mediaId);
                    if (media && media.url !== currentClipUrl) {
                        setCurrentClipUrl(media.url);
                        if (videoRef.current) {
                            videoRef.current.currentTime = timeline.currentTime - clip.startTime + clip.trimStart;
                        }
                    }
                    // Update effects
                    const filterEffects = clip.effects.filter((e): e is FilterEffect => 'id' in e);
                    setCurrentEffects(filterEffects);
                    return;
                }
            }
        }
        setCurrentClipUrl('');
        setCurrentEffects([]);
    }, [timeline.currentTime, timeline.tracks, mediaItems]);

    useEffect(() => {
        if (!videoRef.current) return;

        if (isPlaying) {
            videoRef.current.play();

            // Update timeline current time during playback
            const updateTime = () => {
                if (videoRef.current && isPlaying) {
                    const clip = timeline.tracks
                        .flatMap(t => t.clips)
                        .find(c => timeline.currentTime >= c.startTime &&
                            timeline.currentTime < c.startTime + c.duration);

                    if (clip) {
                        const videoTime = videoRef.current.currentTime;
                        const timelineTime = clip.startTime + videoTime - clip.trimStart;
                        setCurrentTime(timelineTime);
                    }

                    animationFrameRef.current = requestAnimationFrame(updateTime);
                }
            };

            animationFrameRef.current = requestAnimationFrame(updateTime);
        } else {
            videoRef.current.pause();
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        }

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [isPlaying, timeline.tracks, timeline.currentTime]);

    // Update video playback speed
    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.playbackRate = playbackSpeed;
        }
    }, [playbackSpeed]);

    // Update video volume
    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.volume = isMuted ? 0 : volume;
            videoRef.current.muted = isMuted;
        }
    }, [volume, isMuted]);

    const handlePlayPause = () => {
        setPlaying(!isPlaying);
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            // Update timeline current time based on video playback
            // This is simplified - in production you'd sync across all clips
        }
    };

    return (
        <div className="h-full flex flex-col bg-gray-900">
            <div className="flex items-center justify-between p-2 bg-gray-800 border-b border-gray-700">
                <h2 className="text-lg font-semibold text-white">Preview</h2>
            </div>

            {/* Video Canvas */}
            <div className="flex-1 flex items-center justify-center bg-black relative overflow-hidden">
                {currentClipUrl ? (
                    <>
                        <video
                            ref={videoRef}
                            src={currentClipUrl}
                            className="max-w-full max-h-full relative z-10"
                            style={{ filter: effectsToCSSFilter(currentEffects) }}
                            onTimeUpdate={handleTimeUpdate}
                        />
                        {/* Caption Overlay */}
                        {videoRef.current && (
                            <CaptionOverlay
                                currentTime={timeline.currentTime}
                                captionTracks={timeline.captions}
                                videoWidth={videoRef.current.videoWidth}
                                videoHeight={videoRef.current.videoHeight}
                            />
                        )}
                        {/* Volume Meter - positioned in the top-right corner */}
                        {!isMuted && videoRef.current && (
                            <div className="absolute top-4 right-4 z-20">
                                <VolumeMeter audioElement={videoRef.current} />
                            </div>
                        )}
                        {/* Canvas overlay for effects - positioned behind video */}
                        <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0" />
                    </>
                ) : (
                    <div className="text-gray-500 text-center">
                        <svg className="w-24 h-24 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        <p>No video clip at current position</p>
                        <p className="text-sm mt-2">Add clips to the timeline to preview</p>
                    </div>
                )}
            </div>

            {/* Playback Controls */}
            <div className="p-4 bg-gray-800 border-t border-gray-700 space-y-3">
                {/* Timeline Scrubber */}
                <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400 font-mono w-16">
                        {Math.floor(timeline.currentTime / 60)}:{String(Math.floor(timeline.currentTime % 60)).padStart(2, '0')}
                    </span>
                    <input
                        type="range"
                        min="0"
                        max={timeline.duration || 100}
                        step="0.01"
                        value={timeline.currentTime}
                        onChange={(e) => {
                            setCurrentTime(parseFloat(e.target.value));
                            if (isPlaying) setPlaying(false);
                        }}
                        className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                    <span className="text-xs text-gray-400 font-mono w-16">
                        {Math.floor(timeline.duration / 60)}:{String(Math.floor(timeline.duration % 60)).padStart(2, '0')}
                    </span>
                </div>

                {/* Control Buttons */}
                <div className="flex items-center justify-between">
                    {/* Left side - Playback controls */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentTime(0)}
                            className="text-white hover:text-primary-400 p-1"
                            title="Go to start"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M4 5a1 1 0 011-1h2a1 1 0 011 1v10a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM10.293 5.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L15.586 12l-5.293-5.293a1 1 0 010-1.414z" />
                            </svg>
                        </button>

                        <button
                            onClick={() => setCurrentTime(Math.max(0, timeline.currentTime - 1))}
                            className="text-white hover:text-primary-400 p-1"
                            title="Previous frame"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M8.445 14.832A1 1 0 0010 14v-2.798l5.445 3.63A1 1 0 0017 14V6a1 1 0 00-1.555-.832L10 8.798V6a1 1 0 00-1.555-.832l-6 4a1 1 0 000 1.664l6 4z" />
                            </svg>
                        </button>

                        <button
                            onClick={handlePlayPause}
                            className="text-white hover:text-primary-400 p-1"
                        >
                            {isPlaying ? (
                                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                            ) : (
                                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                                </svg>
                            )}
                        </button>

                        <button
                            onClick={() => setCurrentTime(Math.min(timeline.duration, timeline.currentTime + 1))}
                            className="text-white hover:text-primary-400 p-1"
                            title="Next frame"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M4.555 5.168A1 1 0 003 6v8a1 1 0 001.555.832L10 11.202V14a1 1 0 001.555.832l6-4a1 1 0 000-1.664l-6-4A1 1 0 0010 6v2.798l-5.445-3.63z" />
                            </svg>
                        </button>

                        <button
                            onClick={() => setCurrentTime(timeline.duration)}
                            className="text-white hover:text-primary-400 p-1"
                            title="Go to end"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M3.707 5.293a1 1 0 00-1.414 1.414l6 6a1 1 0 001.414 0l6-6a1 1 0 00-1.414-1.414L10 9.586 5.707 5.293zM12 14a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 01-1 1h-2a1 1 0 01-1-1v-2z" />
                            </svg>
                        </button>
                    </div>

                    {/* Right side - Volume and Speed */}
                    <div className="flex items-center gap-4">
                        {/* Volume Control */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setIsMuted(!isMuted)}
                                className="text-white hover:text-primary-400"
                                title={isMuted ? "Unmute" : "Mute"}
                            >
                                {isMuted || volume === 0 ? (
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                ) : (
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
                                    </svg>
                                )}
                            </button>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.01"
                                value={isMuted ? 0 : volume}
                                onChange={(e) => {
                                    setVolume(parseFloat(e.target.value));
                                    if (parseFloat(e.target.value) > 0) setIsMuted(false);
                                }}
                                className="w-20 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                            />
                        </div>

                        {/* Playback Speed */}
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-400">Speed:</span>
                            <select
                                value={playbackSpeed}
                                onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                                className="bg-gray-700 text-white text-xs px-2 py-1 rounded border border-gray-600 focus:border-primary-500 focus:outline-none"
                            >
                                <option value="0.25">0.25x</option>
                                <option value="0.5">0.5x</option>
                                <option value="0.75">0.75x</option>
                                <option value="1">1x</option>
                                <option value="1.25">1.25x</option>
                                <option value="1.5">1.5x</option>
                                <option value="2">2x</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
