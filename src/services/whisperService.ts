import { WhisperTranscriptionOptions, WhisperResponse, CaptionSegment, CaptionWord } from '../types/caption';
import { generateId } from '../utils/helpers';

/**
 * Service for interacting with OpenAI Whisper API for speech-to-text transcription
 */
export class WhisperService {
    private apiKey: string | null = null;
    private baseUrl = 'https://api.openai.com/v1/audio/transcriptions';

    /**
     * Set the OpenAI API key
     */
    setApiKey(key: string) {
        this.apiKey = key;
        // Store in localStorage for persistence (encrypted in production)
        localStorage.setItem('openai_api_key', key);
    }

    /**
     * Get the stored API key
     */
    getApiKey(): string | null {
        if (!this.apiKey) {
            this.apiKey = localStorage.getItem('openai_api_key');
        }
        return this.apiKey;
    }

    /**
     * Clear the API key
     */
    clearApiKey() {
        this.apiKey = null;
        localStorage.removeItem('openai_api_key');
    }

    /**
     * Extract audio from video file
     */
    private async extractAudio(videoFile: File): Promise<Blob> {
        return new Promise((resolve, reject) => {
            const video = document.createElement('video');
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

            video.src = URL.createObjectURL(videoFile);
            video.crossOrigin = 'anonymous';

            video.onloadedmetadata = async () => {
                try {
                    const source = audioContext.createMediaElementSource(video);
                    const destination = audioContext.createMediaStreamDestination();
                    source.connect(destination);

                    const mediaRecorder = new MediaRecorder(destination.stream);
                    const chunks: Blob[] = [];

                    mediaRecorder.ondataavailable = (e) => {
                        if (e.data.size > 0) {
                            chunks.push(e.data);
                        }
                    };

                    mediaRecorder.onstop = () => {
                        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
                        URL.revokeObjectURL(video.src);
                        resolve(audioBlob);
                    };

                    mediaRecorder.start();
                    video.play();

                    video.onended = () => {
                        mediaRecorder.stop();
                    };
                } catch (error) {
                    reject(error);
                }
            };

            video.onerror = () => {
                reject(new Error('Failed to load video file'));
            };
        });
    }

    /**
     * Transcribe audio/video file using Whisper API
     */
    async transcribe(
        file: File,
        options: WhisperTranscriptionOptions = {}
    ): Promise<WhisperResponse> {
        const apiKey = this.getApiKey();
        if (!apiKey) {
            throw new Error('OpenAI API key not set. Please configure your API key first.');
        }

        // Check file size (Whisper API limit is 25MB)
        const maxSize = 25 * 1024 * 1024; // 25MB
        if (file.size > maxSize) {
            throw new Error('File size exceeds 25MB limit. Please use a smaller file or split it.');
        }

        // Extract audio if it's a video file
        let audioFile = file;
        if (file.type.startsWith('video/')) {
            const audioBlob = await this.extractAudio(file);
            audioFile = new File([audioBlob], 'audio.webm', { type: 'audio/webm' });
        }

        // Prepare form data
        const formData = new FormData();
        formData.append('file', audioFile);
        formData.append('model', options.model || 'whisper-1');

        if (options.language) {
            formData.append('language', options.language);
        }

        if (options.prompt) {
            formData.append('prompt', options.prompt);
        }

        if (options.temperature !== undefined) {
            formData.append('temperature', options.temperature.toString());
        }

        // Use verbose_json to get word-level timestamps
        formData.append('response_format', options.responseFormat || 'verbose_json');
        formData.append('timestamp_granularities[]', 'word');
        formData.append('timestamp_granularities[]', 'segment');

        try {
            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`
                },
                body: formData
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error?.message || 'Transcription failed');
            }

            const result: WhisperResponse = await response.json();
            return result;
        } catch (error) {
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Failed to transcribe audio');
        }
    }

    /**
     * Convert Whisper response to caption segments
     */
    convertToCaptionSegments(response: WhisperResponse): CaptionSegment[] {
        if (!response.segments || response.segments.length === 0) {
            // Fallback: create a single segment from the full text
            return [{
                id: generateId(),
                text: response.text,
                start: 0,
                end: 0,
                words: []
            }];
        }

        return response.segments.map(segment => {
            const words: CaptionWord[] = segment.words?.map(word => ({
                word: word.word,
                start: word.start,
                end: word.end
            })) || [];

            return {
                id: generateId(),
                text: segment.text.trim(),
                start: segment.start,
                end: segment.end,
                words
            };
        });
    }

    /**
     * Export captions to SRT format
     */
    exportToSRT(segments: CaptionSegment[]): string {
        let srt = '';

        segments.forEach((segment, index) => {
            const startTime = this.formatSRTTimestamp(segment.start);
            const endTime = this.formatSRTTimestamp(segment.end);

            srt += `${index + 1}\n`;
            srt += `${startTime} --> ${endTime}\n`;
            srt += `${segment.text}\n\n`;
        });

        return srt;
    }

    /**
     * Export captions to VTT format
     */
    exportToVTT(segments: CaptionSegment[]): string {
        let vtt = 'WEBVTT\n\n';

        segments.forEach(segment => {
            const startTime = this.formatVTTTimestamp(segment.start);
            const endTime = this.formatVTTTimestamp(segment.end);

            vtt += `${startTime} --> ${endTime}\n`;
            vtt += `${segment.text}\n\n`;
        });

        return vtt;
    }

    /**
     * Import captions from SRT file
     */
    async importFromSRT(file: File): Promise<CaptionSegment[]> {
        const content = await file.text();
        const segments: CaptionSegment[] = [];

        const blocks = content.trim().split(/\n\s*\n/);

        for (const block of blocks) {
            const lines = block.split('\n');
            if (lines.length < 3) continue;

            const timeLine = lines[1];
            const timeMatch = timeLine.match(/(\d{2}):(\d{2}):(\d{2}),(\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2}),(\d{3})/);

            if (timeMatch) {
                const start = this.parseSRTTimestamp(timeMatch.slice(1, 5));
                const end = this.parseSRTTimestamp(timeMatch.slice(5, 9));
                const text = lines.slice(2).join(' ');

                segments.push({
                    id: generateId(),
                    text,
                    start,
                    end
                });
            }
        }

        return segments;
    }

    /**
     * Format timestamp for SRT (HH:MM:SS,mmm)
     */
    private formatSRTTimestamp(seconds: number): string {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        const ms = Math.floor((seconds % 1) * 1000);

        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')},${ms.toString().padStart(3, '0')}`;
    }

    /**
     * Format timestamp for VTT (HH:MM:SS.mmm)
     */
    private formatVTTTimestamp(seconds: number): string {
        return this.formatSRTTimestamp(seconds).replace(',', '.');
    }

    /**
     * Parse SRT timestamp to seconds
     */
    private parseSRTTimestamp(parts: string[]): number {
        const [hours, minutes, seconds, ms] = parts.map(Number);
        return hours * 3600 + minutes * 60 + seconds + ms / 1000;
    }

    /**
     * Split long segments for better readability
     */
    splitLongSegments(segments: CaptionSegment[], maxDuration: number = 5, maxWords: number = 10): CaptionSegment[] {
        const result: CaptionSegment[] = [];

        for (const segment of segments) {
            const duration = segment.end - segment.start;
            const words = segment.text.split(' ');

            if (duration <= maxDuration && words.length <= maxWords) {
                result.push(segment);
                continue;
            }

            // Split long segments
            if (segment.words && segment.words.length > 0) {
                // Split by word timestamps
                let currentText = '';
                let currentStart = segment.start;
                let wordCount = 0;

                for (let i = 0; i < segment.words.length; i++) {
                    const word = segment.words[i];
                    currentText += (currentText ? ' ' : '') + word.word;
                    wordCount++;

                    const isLast = i === segment.words.length - 1;
                    const nextWord = !isLast ? segment.words[i + 1] : null;
                    const currentDuration = word.end - currentStart;

                    if (wordCount >= maxWords || currentDuration >= maxDuration || isLast) {
                        result.push({
                            id: generateId(),
                            text: currentText.trim(),
                            start: currentStart,
                            end: word.end
                        });

                        if (nextWord) {
                            currentText = '';
                            currentStart = nextWord.start;
                            wordCount = 0;
                        }
                    }
                }
            } else {
                // Simple split by character count
                const wordsPerSegment = Math.ceil(words.length / Math.ceil(words.length / maxWords));
                const timePerWord = duration / words.length;

                for (let i = 0; i < words.length; i += wordsPerSegment) {
                    const segmentWords = words.slice(i, i + wordsPerSegment);
                    const start = segment.start + (i * timePerWord);
                    const end = segment.start + ((i + segmentWords.length) * timePerWord);

                    result.push({
                        id: generateId(),
                        text: segmentWords.join(' '),
                        start,
                        end
                    });
                }
            }
        }

        return result;
    }
}

// Export singleton instance
export const whisperService = new WhisperService();
