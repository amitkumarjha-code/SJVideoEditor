/**
 * Magic Clips Service
 * AI-powered highlight detection and generation
 */

import { sceneDetectionService, VideoScene } from './sceneDetectionService';
import { audioAnalysisService, AudioFeatures } from './audioAnalysisService';

export interface HighlightClip {
    id: string;
    startTime: number;
    endTime: number;
    duration: number;
    score: number; // 0-100, higher = better highlight
    features: {
        hasSceneChange: boolean;
        hasAudioPeak: boolean;
        hasMotion: boolean;
        hasHighMotion: boolean;
        audioIntensity: number;
        visualIntensity: number;
    };
    reason: string; // Why this clip was selected
}

export interface MagicClipsResult {
    highlights: HighlightClip[];
    totalAnalyzed: number;
    processingTime: number;
}

export interface MagicClipsOptions {
    maxHighlights?: number; // Maximum number of highlights to generate
    minDuration?: number; // Minimum clip duration in seconds
    maxDuration?: number; // Maximum clip duration in seconds
    preferAudioPeaks?: boolean; // Prioritize clips with audio peaks
    preferMotion?: boolean; // Prioritize clips with high motion
    sceneChangeWeight?: number; // Weight for scene changes (0-1)
    audioPeakWeight?: number; // Weight for audio peaks (0-1)
    motionWeight?: number; // Weight for motion (0-1)
    onProgress?: (stage: string, progress: number) => void;
}

export interface HighlightPreferences {
    maxClips: number;
    minDuration: number;
    maxDuration: number;
    preferAudioPeaks: boolean;
    preferMotion: boolean;
    weights: {
        sceneChange: number;
        audioPeak: number;
        motion: number;
    };
}

export class MagicClipsService {
    private generateId(): string {
        return `highlight_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Generate magic highlight clips from a video
     */
    async generateHighlights(
        videoFile: File,
        preferences: HighlightPreferences,
        onProgress?: (progress: number) => void
    ): Promise<HighlightClip[]> {
        const {
            maxClips,
            minDuration,
            maxDuration,
            preferAudioPeaks,
            preferMotion,
            weights
        } = preferences;

        // Step 1: Detect scenes (40% of progress)
        if (onProgress) onProgress(0);

        const scenes = await sceneDetectionService.detectScenes(videoFile, {
            threshold: 0.3,
            minSceneDuration: minDuration,
            sampleRate: 2,
            onProgress: (p: number) => onProgress && onProgress(p * 40)
        });

        if (onProgress) onProgress(40);

        // Step 2: Analyze audio (30% of progress)
        let audioFeatures: AudioFeatures;
        try {
            audioFeatures = await audioAnalysisService.analyzeAudio(videoFile, {
                sampleRate: 10,
                peakThreshold: 0.5,
                silenceThreshold: 0.1,
                onProgress: (p: number) => onProgress && onProgress(40 + p * 30)
            });
        } catch (error) {
            console.warn('Audio analysis failed, continuing without audio features:', error);
            audioFeatures = {
                peaks: [],
                segments: [],
                averageVolume: 0,
                dynamicRange: 0
            };
        }

        if (onProgress) onProgress(70);

        // Step 3: Score each scene (20% of progress)
        const scoredScenes = await this.scoreScenes(
            scenes,
            audioFeatures,
            videoFile,
            {
                sceneChangeWeight: weights.sceneChange,
                audioPeakWeight: weights.audioPeak,
                motionWeight: weights.motion,
                preferAudioPeaks,
                preferMotion
            }
        );

        if (onProgress) onProgress(90);

        // Step 4: Select top highlights
        const highlights = scoredScenes
            .filter(scene => scene.duration >= minDuration && scene.duration <= maxDuration)
            .sort((a, b) => b.score - a.score)
            .slice(0, maxClips)
            .map(scene => ({
                id: this.generateId(),
                startTime: scene.startTime,
                endTime: scene.endTime,
                duration: scene.duration,
                score: scene.score,
                features: scene.features,
                reason: this.generateReason(scene.features, scene.score)
            }));

        if (onProgress) onProgress(100);

        return highlights;
    }

    /**
     * Score scenes based on multiple features
     */
    private async scoreScenes(
        scenes: VideoScene[],
        audioFeatures: AudioFeatures,
        _videoFile: File,
        weights: {
            sceneChangeWeight: number;
            audioPeakWeight: number;
            motionWeight: number;
            preferAudioPeaks: boolean;
            preferMotion: boolean;
        }
    ): Promise<Array<VideoScene & { score: number; features: any }>> {
        const scoredScenes = [];

        for (const scene of scenes) {
            // Scene change score (based on confidence)
            const sceneChangeScore = scene.confidence;

            // Audio peak score
            const scenePeaks = audioFeatures.peaks.filter(
                peak => peak.time >= scene.startTime && peak.time <= scene.endTime
            );
            const avgPeakAmplitude = scenePeaks.length > 0
                ? scenePeaks.reduce((sum, peak) => sum + peak.amplitude, 0) / scenePeaks.length
                : 0;
            const audioPeakScore = Math.min(avgPeakAmplitude + (scenePeaks.length * 0.1), 1);

            // Motion score (simplified - based on scene confidence as proxy)
            // In production, you'd analyze motion for each scene
            const motionScore = scene.confidence * 0.8; // Use scene confidence as motion proxy

            // Calculate weighted score
            let totalScore = 0;
            totalScore += sceneChangeScore * weights.sceneChangeWeight;
            totalScore += audioPeakScore * weights.audioPeakWeight;
            totalScore += motionScore * weights.motionWeight;

            // Apply preferences
            if (weights.preferAudioPeaks && audioPeakScore > 0.5) {
                totalScore *= 1.2;
            }
            if (weights.preferMotion && motionScore > 0.5) {
                totalScore *= 1.1;
            }

            // Normalize to 0-100
            const finalScore = Math.min(totalScore * 100, 100);

            scoredScenes.push({
                ...scene,
                score: finalScore,
                features: {
                    hasSceneChange: scene.confidence > 0.5,
                    hasAudioPeak: scenePeaks.length > 0,
                    hasMotion: motionScore > 0.4,
                    hasHighMotion: motionScore > 0.6,
                    audioIntensity: audioPeakScore,
                    visualIntensity: sceneChangeScore
                }
            });
        }

        return scoredScenes;
    }

    /**
     * Generate human-readable reason for clip selection
     */
    private generateReason(features: any, score: number): string {
        const reasons: string[] = [];

        if (features.hasSceneChange) {
            reasons.push('Scene transition');
        }
        if (features.hasAudioPeak) {
            reasons.push('Audio peak');
        }
        if (features.hasMotion) {
            reasons.push('High motion');
        }

        if (reasons.length === 0) {
            return 'Interesting moment';
        }

        if (score >= 80) {
            return `Excellent ${reasons.join(' + ')}`;
        } else if (score >= 60) {
            return `Good ${reasons.join(' + ')}`;
        } else {
            return reasons.join(' + ');
        }
    }

    /**
     * Quick analysis for preview (faster, less accurate)
     */
    async quickAnalyze(
        videoFile: File,
        preferences: HighlightPreferences,
        onProgress?: (progress: number) => void
    ): Promise<HighlightClip[]> {
        try {
            if (onProgress) onProgress(10);

            // Quick scene detection
            const sceneTimes = await sceneDetectionService.quickDetect(videoFile, 20);

            if (onProgress) onProgress(50);

            // Quick audio check
            const audioCheck = await audioAnalysisService.quickAnalyze(videoFile);

            if (onProgress) onProgress(80);

            // Create simple highlights from scenes
            const highlights: HighlightClip[] = sceneTimes
                .slice(0, preferences.maxClips)
                .map((time, index) => {
                    const duration = Math.min(
                        preferences.maxDuration,
                        Math.max(preferences.minDuration, 5)
                    );
                    return {
                        id: this.generateId(),
                        startTime: time,
                        endTime: time + duration,
                        duration,
                        score: 70 - (index * 5), // Simple scoring
                        features: {
                            hasSceneChange: true,
                            hasAudioPeak: audioCheck.hasAudio,
                            hasMotion: true,
                            hasHighMotion: false,
                            audioIntensity: audioCheck.hasAudio ? 0.5 : 0,
                            visualIntensity: 0.7
                        },
                        reason: 'Scene transition (preview mode)'
                    };
                });

            if (onProgress) onProgress(100);

            return highlights;
        } catch (error) {
            console.error('Quick analysis failed:', error);
            return [];
        }
    }

    /**
     * Export highlights as a timeline configuration
     */
    exportToTimeline(highlights: HighlightClip[], videoFile: File) {
        return highlights.map((highlight) => ({
            id: highlight.id,
            file: videoFile,
            startTime: highlight.startTime,
            endTime: highlight.endTime,
            duration: highlight.duration,
            type: 'video' as const,
            x: 0,
            y: 0,
            width: 640,
            height: 360,
            scale: 1,
            rotation: 0,
            opacity: 1
        }));
    }
}

export const magicClipsService = new MagicClipsService();
