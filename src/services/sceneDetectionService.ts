/**
 * Scene Detection Service
 * Analyzes video for scene changes using frame comparison
 */

export interface SceneChange {
    time: number;
    confidence: number; // 0-1, higher = more confident it's a scene change
    frameIndex: number;
}

export interface VideoScene {
    startTime: number;
    endTime: number;
    duration: number;
    frameCount: number;
    confidence: number;
}

class SceneDetectionService {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private prevFrameData: ImageData | null = null;

    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d', { willReadFrequently: true })!;
    }

    /**
     * Calculate histogram of a frame
     */
    private calculateHistogram(imageData: ImageData): number[] {
        const histogram = new Array(256).fill(0);
        const data = imageData.data;

        // Sample every 4th pixel for performance
        for (let i = 0; i < data.length; i += 16) {
            const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
            histogram[Math.floor(avg)]++;
        }

        // Normalize
        const total = histogram.reduce((sum, val) => sum + val, 0);
        return histogram.map(val => val / total);
    }

    /**
     * Compare two histograms using chi-square distance
     */
    private compareHistograms(hist1: number[], hist2: number[]): number {
        let distance = 0;
        for (let i = 0; i < hist1.length; i++) {
            if (hist1[i] + hist2[i] > 0) {
                distance += Math.pow(hist1[i] - hist2[i], 2) / (hist1[i] + hist2[i]);
            }
        }
        return distance;
    }

    /**
     * Calculate frame difference percentage
     */
    private calculateFrameDifference(imageData1: ImageData, imageData2: ImageData): number {
        const data1 = imageData1.data;
        const data2 = imageData2.data;
        let totalDiff = 0;
        let count = 0;

        // Sample every 16th pixel for performance
        for (let i = 0; i < data1.length; i += 64) {
            const diff = Math.abs(data1[i] - data2[i]) +
                Math.abs(data1[i + 1] - data2[i + 1]) +
                Math.abs(data1[i + 2] - data2[i + 2]);
            totalDiff += diff;
            count++;
        }

        // Normalize to 0-1
        return totalDiff / (count * 255 * 3);
    }

    /**
     * Detect scene changes in a video
     */
    async detectScenes(
        videoFile: File,
        options: {
            threshold?: number; // Difference threshold for scene change (0-1)
            minSceneDuration?: number; // Minimum scene duration in seconds
            sampleRate?: number; // Frames per second to sample
            onProgress?: (progress: number) => void;
        } = {}
    ): Promise<VideoScene[]> {
        const {
            threshold = 0.3,
            minSceneDuration = 1,
            sampleRate = 2,
            onProgress
        } = options;

        const video = document.createElement('video');
        const url = URL.createObjectURL(videoFile);
        video.src = url;
        video.muted = true;

        await new Promise((resolve, reject) => {
            video.onloadedmetadata = resolve;
            video.onerror = reject;
        });

        const duration = video.duration;
        const frameInterval = 1 / sampleRate;
        const sceneChanges: SceneChange[] = [];

        // Set canvas size
        this.canvas.width = Math.min(320, video.videoWidth);
        this.canvas.height = Math.min(180, video.videoHeight);

        let prevHistogram: number[] | null = null;
        let frameIndex = 0;

        // Analyze frames
        for (let time = 0; time < duration; time += frameInterval) {
            video.currentTime = time;

            await new Promise((resolve) => {
                video.onseeked = () => resolve(null);
                // Timeout in case seek fails
                setTimeout(resolve, 100);
            });

            // Draw frame to canvas
            this.ctx.drawImage(video, 0, 0, this.canvas.width, this.canvas.height);
            const currentFrameData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
            const currentHistogram = this.calculateHistogram(currentFrameData);

            // Compare with previous frame
            if (prevHistogram && this.prevFrameData) {
                const histogramDiff = this.compareHistograms(prevHistogram, currentHistogram);
                const frameDiff = this.calculateFrameDifference(this.prevFrameData, currentFrameData);

                // Combined score
                const score = (histogramDiff + frameDiff) / 2;

                if (score > threshold) {
                    sceneChanges.push({
                        time,
                        confidence: Math.min(score, 1),
                        frameIndex
                    });
                }
            }

            prevHistogram = currentHistogram;
            this.prevFrameData = currentFrameData;
            frameIndex++;

            if (onProgress) {
                onProgress((time / duration) * 100);
            }
        }

        // Convert scene changes to scenes
        const scenes: VideoScene[] = [];
        let lastSceneStart = 0;

        for (let i = 0; i < sceneChanges.length; i++) {
            const sceneEnd = sceneChanges[i].time;
            const sceneDuration = sceneEnd - lastSceneStart;

            if (sceneDuration >= minSceneDuration) {
                scenes.push({
                    startTime: lastSceneStart,
                    endTime: sceneEnd,
                    duration: sceneDuration,
                    frameCount: Math.floor(sceneDuration * sampleRate),
                    confidence: sceneChanges[i].confidence
                });
            }

            lastSceneStart = sceneEnd;
        }

        // Add final scene
        if (duration - lastSceneStart >= minSceneDuration) {
            scenes.push({
                startTime: lastSceneStart,
                endTime: duration,
                duration: duration - lastSceneStart,
                frameCount: Math.floor((duration - lastSceneStart) * sampleRate),
                confidence: 0.5
            });
        }

        // Cleanup
        URL.revokeObjectURL(url);
        this.prevFrameData = null;

        return scenes;
    }

    /**
     * Analyze motion intensity in a video segment
     */
    async analyzeMotion(
        videoFile: File,
        startTime: number,
        endTime: number,
        onProgress?: (progress: number) => void
    ): Promise<number> {
        const video = document.createElement('video');
        const url = URL.createObjectURL(videoFile);
        video.src = url;
        video.muted = true;

        await new Promise((resolve, reject) => {
            video.onloadedmetadata = resolve;
            video.onerror = reject;
        });

        // Set canvas size
        this.canvas.width = Math.min(160, video.videoWidth);
        this.canvas.height = Math.min(90, video.videoHeight);

        const sampleRate = 5; // 5 frames per second
        const frameInterval = 1 / sampleRate;
        const motionScores: number[] = [];
        let prevFrame: ImageData | null = null;

        for (let time = startTime; time < endTime; time += frameInterval) {
            video.currentTime = time;

            await new Promise((resolve) => {
                video.onseeked = () => resolve(null);
                setTimeout(resolve, 100);
            });

            this.ctx.drawImage(video, 0, 0, this.canvas.width, this.canvas.height);
            const currentFrame = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);

            if (prevFrame) {
                const motion = this.calculateFrameDifference(prevFrame, currentFrame);
                motionScores.push(motion);
            }

            prevFrame = currentFrame;

            if (onProgress) {
                onProgress(((time - startTime) / (endTime - startTime)) * 100);
            }
        }

        // Cleanup
        URL.revokeObjectURL(url);

        // Return average motion score
        return motionScores.length > 0
            ? motionScores.reduce((sum, score) => sum + score, 0) / motionScores.length
            : 0;
    }

    /**
     * Quick scene detection for fast preview
     */
    async quickDetect(videoFile: File, maxSamples: number = 20): Promise<number[]> {
        const video = document.createElement('video');
        const url = URL.createObjectURL(videoFile);
        video.src = url;
        video.muted = true;

        await new Promise((resolve, reject) => {
            video.onloadedmetadata = resolve;
            video.onerror = reject;
        });

        const duration = video.duration;
        const interval = duration / maxSamples;
        const sceneChangeTimes: number[] = [0]; // Always include start

        this.canvas.width = Math.min(160, video.videoWidth);
        this.canvas.height = Math.min(90, video.videoHeight);

        let prevHistogram: number[] | null = null;

        for (let i = 0; i < maxSamples; i++) {
            const time = i * interval;
            video.currentTime = time;

            await new Promise((resolve) => {
                video.onseeked = () => resolve(null);
                setTimeout(resolve, 50);
            });

            this.ctx.drawImage(video, 0, 0, this.canvas.width, this.canvas.height);
            const frameData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
            const histogram = this.calculateHistogram(frameData);

            if (prevHistogram) {
                const diff = this.compareHistograms(prevHistogram, histogram);
                if (diff > 0.4) {
                    sceneChangeTimes.push(time);
                }
            }

            prevHistogram = histogram;
        }

        URL.revokeObjectURL(url);
        return sceneChangeTimes;
    }
}

export const sceneDetectionService = new SceneDetectionService();
