/**
 * Audio Analysis Service
 * Analyzes audio for peaks, volume levels, and interesting moments
 */

export interface AudioPeak {
    time: number;
    amplitude: number; // 0-1
    duration: number;
}

export interface AudioSegment {
    startTime: number;
    endTime: number;
    averageVolume: number; // 0-1
    peakVolume: number; // 0-1
    hasAudio: boolean;
    isSilence: boolean;
}

export interface AudioFeatures {
    peaks: AudioPeak[];
    segments: AudioSegment[];
    averageVolume: number;
    dynamicRange: number; // Difference between loudest and quietest parts
}

class AudioAnalysisService {
    /**
     * Extract audio features from a video or audio file
     */
    async analyzeAudio(
        file: File,
        options: {
            sampleRate?: number; // Samples per second
            peakThreshold?: number; // Threshold for peak detection (0-1)
            silenceThreshold?: number; // Threshold for silence detection (0-1)
            onProgress?: (progress: number) => void;
        } = {}
    ): Promise<AudioFeatures> {
        const {
            sampleRate = 10,
            peakThreshold = 0.6,
            silenceThreshold = 0.1,
            onProgress
        } = options;

        // Create audio context
        const audioContext = new AudioContext();

        // Load and decode audio
        const arrayBuffer = await file.arrayBuffer();
        let audioBuffer: AudioBuffer;

        try {
            audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        } catch (error) {
            // If file is video, try extracting audio
            audioBuffer = await this.extractAudioFromVideo(file);
        }

        const duration = audioBuffer.duration;
        const channelData = audioBuffer.getChannelData(0); // Use first channel
        const sampleInterval = audioBuffer.sampleRate / sampleRate;

        const volumes: number[] = [];
        const peaks: AudioPeak[] = [];
        const segments: AudioSegment[] = [];

        // Analyze volume levels
        for (let i = 0; i < channelData.length; i += sampleInterval) {
            const samples = channelData.slice(i, i + sampleInterval);

            // Calculate RMS (root mean square) for volume
            const rms = Math.sqrt(
                samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length
            );

            volumes.push(rms);

            // Detect peaks
            if (rms > peakThreshold) {
                const time = (i / audioBuffer.sampleRate);
                const peakDuration = sampleInterval / audioBuffer.sampleRate;

                // Merge adjacent peaks
                const lastPeak = peaks[peaks.length - 1];
                if (lastPeak && time - lastPeak.time < 0.5) {
                    lastPeak.amplitude = Math.max(lastPeak.amplitude, rms);
                    lastPeak.duration = time - lastPeak.time + peakDuration;
                } else {
                    peaks.push({
                        time,
                        amplitude: rms,
                        duration: peakDuration
                    });
                }
            }

            if (onProgress) {
                onProgress((i / channelData.length) * 100);
            }
        }

        // Create segments
        const segmentDuration = 2; // 2 second segments
        const segmentCount = Math.ceil(duration / segmentDuration);

        for (let i = 0; i < segmentCount; i++) {
            const startTime = i * segmentDuration;
            const endTime = Math.min((i + 1) * segmentDuration, duration);
            const startIndex = Math.floor((i * segmentDuration / duration) * volumes.length);
            const endIndex = Math.floor(((i + 1) * segmentDuration / duration) * volumes.length);

            const segmentVolumes = volumes.slice(startIndex, endIndex);
            const averageVolume = segmentVolumes.reduce((sum, v) => sum + v, 0) / segmentVolumes.length;
            const peakVolume = Math.max(...segmentVolumes);
            const hasAudio = averageVolume > silenceThreshold;
            const isSilence = averageVolume < silenceThreshold;

            segments.push({
                startTime,
                endTime,
                averageVolume,
                peakVolume,
                hasAudio,
                isSilence
            });
        }

        // Calculate overall features
        const averageVolume = volumes.reduce((sum, v) => sum + v, 0) / volumes.length;
        const maxVolume = Math.max(...volumes);
        const minVolume = Math.min(...volumes.filter(v => v > silenceThreshold));
        const dynamicRange = maxVolume - minVolume;

        await audioContext.close();

        return {
            peaks,
            segments,
            averageVolume,
            dynamicRange
        };
    }

    /**
     * Extract audio from video file
     */
    private async extractAudioFromVideo(videoFile: File): Promise<AudioBuffer> {
        return new Promise((resolve, reject) => {
            const video = document.createElement('video');
            const url = URL.createObjectURL(videoFile);
            video.src = url;
            video.muted = true;

            video.onloadedmetadata = async () => {
                try {
                    const audioContext = new AudioContext();
                    const mediaElement = audioContext.createMediaElementSource(video);
                    const destination = audioContext.createMediaStreamDestination();

                    mediaElement.connect(destination);
                    video.muted = false;

                    const mediaRecorder = new MediaRecorder(destination.stream);
                    const chunks: Blob[] = [];

                    mediaRecorder.ondataavailable = (e) => {
                        if (e.data.size > 0) {
                            chunks.push(e.data);
                        }
                    };

                    mediaRecorder.onstop = async () => {
                        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
                        const arrayBuffer = await audioBlob.arrayBuffer();
                        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

                        URL.revokeObjectURL(url);
                        await audioContext.close();
                        resolve(audioBuffer);
                    };

                    mediaRecorder.start();
                    await video.play();

                    // Record for a few seconds or until video ends
                    const recordDuration = Math.min(video.duration, 30) * 1000;
                    setTimeout(() => {
                        video.pause();
                        mediaRecorder.stop();
                    }, recordDuration);

                } catch (error) {
                    URL.revokeObjectURL(url);
                    reject(error);
                }
            };

            video.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error('Failed to load video'));
            };
        });
    }

    /**
     * Quick audio analysis for fast preview
     */
    async quickAnalyze(file: File): Promise<{ hasAudio: boolean; averageVolume: number }> {
        try {
            const audioContext = new AudioContext();
            const arrayBuffer = await file.arrayBuffer();

            let audioBuffer: AudioBuffer;
            try {
                audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
            } catch {
                // Try extracting from video (simplified version)
                await audioContext.close();
                return { hasAudio: false, averageVolume: 0 };
            }

            const channelData = audioBuffer.getChannelData(0);
            const sampleCount = Math.min(channelData.length, 44100 * 5); // First 5 seconds

            let sum = 0;
            for (let i = 0; i < sampleCount; i += 1000) {
                sum += Math.abs(channelData[i]);
            }

            const averageVolume = sum / (sampleCount / 1000);
            const hasAudio = averageVolume > 0.01;

            await audioContext.close();

            return { hasAudio, averageVolume };
        } catch (error) {
            return { hasAudio: false, averageVolume: 0 };
        }
    }

    /**
     * Detect speech vs music using zero-crossing rate
     */
    detectSpeechSegments(audioBuffer: AudioBuffer, threshold: number = 0.05): AudioSegment[] {
        const channelData = audioBuffer.getChannelData(0);
        const windowSize = audioBuffer.sampleRate * 0.5; // 0.5 second windows
        const segments: AudioSegment[] = [];

        for (let i = 0; i < channelData.length; i += windowSize) {
            const window = channelData.slice(i, i + windowSize);

            // Calculate zero-crossing rate
            let crossings = 0;
            for (let j = 1; j < window.length; j++) {
                if ((window[j] >= 0 && window[j - 1] < 0) ||
                    (window[j] < 0 && window[j - 1] >= 0)) {
                    crossings++;
                }
            }

            const zcr = crossings / window.length;
            const isSpeech = zcr > threshold;

            const startTime = i / audioBuffer.sampleRate;
            const endTime = (i + windowSize) / audioBuffer.sampleRate;

            // Calculate volume
            const rms = Math.sqrt(
                window.reduce((sum, sample) => sum + sample * sample, 0) / window.length
            );

            if (isSpeech && rms > 0.05) {
                segments.push({
                    startTime,
                    endTime,
                    averageVolume: rms,
                    peakVolume: Math.max(...window.map(Math.abs)),
                    hasAudio: true,
                    isSilence: false
                });
            }
        }

        return segments;
    }
}

export const audioAnalysisService = new AudioAnalysisService();
