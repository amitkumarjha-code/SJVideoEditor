/**
 * Audio Waveform Generator
 * Generates visual waveform data from audio files
 */

export interface WaveformData {
    peaks: number[];
    duration: number;
    sampleRate: number;
}

export class AudioWaveformService {
    /**
     * Generate waveform data from an audio file
     */
    static async generateWaveform(
        audioFile: Blob,
        samples: number = 200
    ): Promise<WaveformData> {
        try {
            // Create audio context
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

            // Load audio data
            const arrayBuffer = await audioFile.arrayBuffer();
            const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

            const duration = audioBuffer.duration;
            const sampleRate = audioBuffer.sampleRate;
            const channelData = audioBuffer.getChannelData(0); // Use first channel

            // Calculate peaks
            const peaks = this.extractPeaks(channelData, samples);

            // Close audio context to free resources
            audioContext.close();

            return {
                peaks,
                duration,
                sampleRate
            };
        } catch (error) {
            console.error('Failed to generate waveform:', error);
            // Return empty waveform on error
            return {
                peaks: new Array(samples).fill(0),
                duration: 0,
                sampleRate: 0
            };
        }
    }

    /**
     * Extract peak values from audio channel data
     */
    private static extractPeaks(channelData: Float32Array, samples: number): number[] {
        const peaks: number[] = [];
        const blockSize = Math.floor(channelData.length / samples);

        for (let i = 0; i < samples; i++) {
            const start = i * blockSize;
            const end = Math.min(start + blockSize, channelData.length);
            let max = 0;

            // Find max absolute value in this block
            for (let j = start; j < end; j++) {
                const abs = Math.abs(channelData[j]);
                if (abs > max) {
                    max = abs;
                }
            }

            peaks.push(max);
        }

        return peaks;
    }

    /**
     * Generate waveform data from URL (for existing audio elements)
     */
    static async generateWaveformFromUrl(
        url: string,
        samples: number = 200
    ): Promise<WaveformData> {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            return this.generateWaveform(blob, samples);
        } catch (error) {
            console.error('Failed to fetch audio for waveform:', error);
            return {
                peaks: new Array(samples).fill(0),
                duration: 0,
                sampleRate: 0
            };
        }
    }

    /**
     * Calculate RMS (Root Mean Square) for volume level
     */
    static calculateRMS(audioData: Float32Array): number {
        let sum = 0;
        for (let i = 0; i < audioData.length; i++) {
            sum += audioData[i] * audioData[i];
        }
        return Math.sqrt(sum / audioData.length);
    }

    /**
     * Get volume level at specific time
     */
    static async getVolumeAtTime(
        audioFile: Blob,
        time: number
    ): Promise<number> {
        try {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const arrayBuffer = await audioFile.arrayBuffer();
            const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

            const sampleRate = audioBuffer.sampleRate;
            const sampleIndex = Math.floor(time * sampleRate);
            const windowSize = Math.floor(sampleRate * 0.1); // 100ms window

            const channelData = audioBuffer.getChannelData(0);
            const start = Math.max(0, sampleIndex - windowSize / 2);
            const end = Math.min(channelData.length, sampleIndex + windowSize / 2);

            const windowData = channelData.slice(start, end);
            const rms = this.calculateRMS(windowData);

            audioContext.close();

            return rms;
        } catch (error) {
            console.error('Failed to get volume at time:', error);
            return 0;
        }
    }

    /**
     * Normalize peaks to 0-1 range
     */
    static normalizePeaks(peaks: number[]): number[] {
        const max = Math.max(...peaks, 0.001); // Avoid division by zero
        return peaks.map(peak => peak / max);
    }

    /**
     * Smooth waveform data
     */
    static smoothWaveform(peaks: number[], windowSize: number = 3): number[] {
        const smoothed: number[] = [];
        const halfWindow = Math.floor(windowSize / 2);

        for (let i = 0; i < peaks.length; i++) {
            let sum = 0;
            let count = 0;

            for (let j = Math.max(0, i - halfWindow); j <= Math.min(peaks.length - 1, i + halfWindow); j++) {
                sum += peaks[j];
                count++;
            }

            smoothed.push(sum / count);
        }

        return smoothed;
    }
}
