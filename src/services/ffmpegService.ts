import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL, fetchFile } from '@ffmpeg/util';
import { MediaMetadata } from '../types/media';
import { Timeline, Effect } from '../types/timeline';
import { ExportSettings } from '../types/export';

class FFmpegService {
    private ffmpeg: FFmpeg;
    private loaded: boolean = false;

    constructor() {
        this.ffmpeg = new FFmpeg();
    }

    async initialize(onProgress?: (progress: number) => void): Promise<void> {
        if (this.loaded) return;

        const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';

        if (onProgress) {
            this.ffmpeg.on('log', ({ message }) => {
                console.log(message);
            });
        }

        try {
            console.log('🔄 Loading FFmpeg from:', baseURL);

            // Try direct URLs first (works better with Vite's CORS headers)
            await this.ffmpeg.load({
                coreURL: `${baseURL}/ffmpeg-core.js`,
                wasmURL: `${baseURL}/ffmpeg-core.wasm`,
            });

            this.loaded = true;
            console.log('✅ FFmpeg loaded successfully!');
        } catch (error) {
            console.error('❌ Failed to load FFmpeg with direct URLs:', error);

            // Fallback: try with toBlobURL
            try {
                console.log('🔄 Retrying with toBlobURL...');
                await this.ffmpeg.load({
                    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
                    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
                });
                this.loaded = true;
                console.log('✅ FFmpeg loaded successfully with toBlobURL!');
            } catch (retryError) {
                console.error('❌ Failed to load FFmpeg (both methods):', retryError);
                throw retryError;
            }
        }
    }

    async extractThumbnail(videoFile: File, timeInSeconds: number = 1): Promise<string> {
        if (!this.loaded) await this.initialize();

        const inputName = 'input.mp4';
        const outputName = 'thumbnail.jpg';

        await this.ffmpeg.writeFile(inputName, await fetchFile(videoFile));

        await this.ffmpeg.exec([
            '-i', inputName,
            '-ss', timeInSeconds.toString(),
            '-vframes', '1',
            '-vf', 'scale=320:-1',
            outputName
        ]);

        const data = await this.ffmpeg.readFile(outputName);
        const blob = new Blob([new Uint8Array(data as Uint8Array)], { type: 'image/jpeg' });
        const url = URL.createObjectURL(blob);

        // Cleanup
        await this.ffmpeg.deleteFile(inputName);
        await this.ffmpeg.deleteFile(outputName);

        return url;
    }

    async getVideoMetadata(videoFile: File): Promise<MediaMetadata> {
        // Simple metadata extraction without FFmpeg file operations
        const video = document.createElement('video');
        video.src = URL.createObjectURL(videoFile);

        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                URL.revokeObjectURL(video.src);
                reject(new Error('Metadata loading timeout'));
            }, 5000);

            video.onloadedmetadata = () => {
                clearTimeout(timeout);
                const metadata: MediaMetadata = {
                    width: video.videoWidth,
                    height: video.videoHeight,
                    fps: 30, // Default, can be detected with more complex parsing
                    hasAudio: true, // Default assumption
                };

                URL.revokeObjectURL(video.src);
                resolve(metadata);
            };

            video.onerror = () => {
                clearTimeout(timeout);
                URL.revokeObjectURL(video.src);
                reject(new Error('Failed to load video metadata'));
            };
        });
    }

    async trimVideo(
        videoFile: File,
        startTime: number,
        duration: number
    ): Promise<Blob> {
        if (!this.loaded) await this.initialize();

        const inputName = 'input.mp4';
        const outputName = 'output.mp4';

        await this.ffmpeg.writeFile(inputName, await fetchFile(videoFile));

        await this.ffmpeg.exec([
            '-i', inputName,
            '-ss', startTime.toString(),
            '-t', duration.toString(),
            '-c', 'copy',
            outputName
        ]);

        const data = await this.ffmpeg.readFile(outputName);
        const blob = new Blob([new Uint8Array(data as Uint8Array)], { type: 'video/mp4' });

        await this.ffmpeg.deleteFile(inputName);
        await this.ffmpeg.deleteFile(outputName);

        return blob;
    }

    async removeAudio(videoFile: File): Promise<Blob> {
        if (!this.loaded) await this.initialize();

        const inputName = 'input.mp4';
        const outputName = 'output.mp4';

        await this.ffmpeg.writeFile(inputName, await fetchFile(videoFile));

        await this.ffmpeg.exec([
            '-i', inputName,
            '-c', 'copy',
            '-an',
            outputName
        ]);

        const data = await this.ffmpeg.readFile(outputName);
        const blob = new Blob([new Uint8Array(data as Uint8Array)], { type: 'video/mp4' });

        await this.ffmpeg.deleteFile(inputName);
        await this.ffmpeg.deleteFile(outputName);

        return blob;
    }

    async extractAudio(videoFile: File): Promise<Blob> {
        if (!this.loaded) await this.initialize();

        const inputName = 'input.mp4';
        const outputName = 'audio.mp3';

        await this.ffmpeg.writeFile(inputName, await fetchFile(videoFile));

        await this.ffmpeg.exec([
            '-i', inputName,
            '-vn',
            '-acodec', 'libmp3lame',
            outputName
        ]);

        const data = await this.ffmpeg.readFile(outputName);
        const blob = new Blob([new Uint8Array(data as Uint8Array)], { type: 'audio/mp3' });

        await this.ffmpeg.deleteFile(inputName);
        await this.ffmpeg.deleteFile(outputName);

        return blob;
    }

    /**
     * Build FFmpeg filter string from effects
     */
    private buildFilterString(effects: Effect[]): string {
        const filters: string[] = [];

        effects.forEach(effect => {
            if ('id' in effect) {
                // FilterEffect
                if (!effect.enabled) return;

                switch (effect.type) {
                    case 'brightness':
                        // FFmpeg brightness: -1 to 1, where 0 is normal
                        // Our intensity: 0-200%, where 100% is normal
                        filters.push(`eq=brightness=${(effect.intensity - 100) / 100}`);
                        break;
                    case 'contrast':
                        // FFmpeg contrast: 0-4, where 1 is normal
                        // Our intensity: 0-200%, where 100% is normal
                        filters.push(`eq=contrast=${effect.intensity / 100}`);
                        break;
                    case 'saturation':
                        // FFmpeg saturation: 0-3, where 1 is normal
                        // Our intensity: 0-200%, where 100% is normal
                        filters.push(`eq=saturation=${effect.intensity / 100}`);
                        break;
                    case 'blur':
                        // Our intensity: 0-20px
                        if (effect.intensity > 0) {
                            filters.push(`boxblur=${effect.intensity}:1`);
                        }
                        break;
                    case 'grayscale':
                        // Our intensity: 0-100%
                        if (effect.intensity > 0) {
                            filters.push(`hue=s=${1 - (effect.intensity / 100)}`);
                        }
                        break;
                    case 'sepia':
                        // Our intensity: 0-100%
                        if (effect.intensity > 0) {
                            const amount = effect.intensity / 100;
                            filters.push(`colorchannelmixer=${0.393 * amount}:${0.769 * amount}:${0.189 * amount}:0:${0.349 * amount}:${0.686 * amount}:${0.168 * amount}:0:${0.272 * amount}:${0.534 * amount}:${0.131 * amount}`);
                        }
                        break;
                    case 'hue-rotate':
                        // Our intensity: 0-360deg
                        if (effect.intensity > 0) {
                            filters.push(`hue=h=${effect.intensity}`);
                        }
                        break;
                    case 'invert':
                        // Our intensity: 0-100%
                        if (effect.intensity > 0) {
                            filters.push(`negate=${effect.intensity / 100}`);
                        }
                        break;
                }
            }
        });

        return filters.length > 0 ? filters.join(',') : '';
    }

    /**
     * Export the full timeline to a video file
     */
    async exportVideo(
        timeline: Timeline,
        mediaBlobs: Map<string, Blob>,
        settings: ExportSettings,
        onProgress?: (progress: number) => void
    ): Promise<Blob> {
        if (!this.loaded) await this.initialize();

        console.log('Starting export with settings:', settings);

        // Set up progress monitoring
        if (onProgress) {
            this.ffmpeg.on('progress', ({ progress }) => {
                onProgress(Math.round(progress * 100));
            });
        }

        // Get all video clips sorted by start time
        const videoClips = timeline.tracks
            .filter(track => track.type === 'video')
            .flatMap(track => track.clips)
            .sort((a, b) => a.startTime - b.startTime);

        if (videoClips.length === 0) {
            throw new Error('No video clips to export');
        }

        // Get background music clips from the music track
        const musicClips = timeline.tracks
            .filter(track => track.id === 'music-1')
            .flatMap(track => track.clips)
            .sort((a, b) => a.startTime - b.startTime);

        // Get audio clips for ducking detection
        const audioClips = timeline.tracks
            .filter(track => track.type === 'audio' && track.id !== 'music-1')
            .flatMap(track => track.clips)
            .filter(clip => clip.audioEnabled);

        // Process each clip
        const processedClips: string[] = [];
        for (let i = 0; i < videoClips.length; i++) {
            const clip = videoClips[i];
            const blob = mediaBlobs.get(clip.mediaId);
            if (!blob) continue;

            const inputName = `input_${i}.mp4`;
            const outputName = `clip_${i}.mp4`;

            // Write input file
            await this.ffmpeg.writeFile(inputName, await fetchFile(blob));

            // Build FFmpeg command for this clip
            const args: string[] = ['-i', inputName];

            // Apply trim
            if (clip.trimStart > 0) {
                args.push('-ss', clip.trimStart.toString());
            }
            args.push('-t', clip.duration.toString());

            // Apply video filters (effects)
            const filterStr = this.buildFilterString(clip.effects);
            if (filterStr) {
                args.push('-vf', filterStr);
            }

            // Handle audio
            if (!clip.audioEnabled) {
                args.push('-an');
            } else if (clip.volume !== 1) {
                args.push('-af', `volume=${clip.volume}`);
            }

            // Output settings
            args.push('-c:v', 'libx264');
            args.push('-preset', settings.quality);
            args.push('-crf', '23');
            args.push(outputName);

            await this.ffmpeg.exec(args);
            processedClips.push(outputName);

            await this.ffmpeg.deleteFile(inputName);
        }

        // Concatenate all clips
        let videoOutput = 'video_concat.mp4';

        if (processedClips.length === 1) {
            // Just rename the single clip
            videoOutput = processedClips[0];
        } else {
            // Create concat file
            const concatList = processedClips.map(clip => `file '${clip}'`).join('\n');
            await this.ffmpeg.writeFile('concat.txt', new TextEncoder().encode(concatList));

            // Concatenate
            await this.ffmpeg.exec([
                '-f', 'concat',
                '-safe', '0',
                '-i', 'concat.txt',
                '-c', 'copy',
                videoOutput
            ]);

            // Cleanup
            await this.ffmpeg.deleteFile('concat.txt');
            for (const clip of processedClips) {
                await this.ffmpeg.deleteFile(clip);
            }
        }

        // Now handle background music if present
        let finalOutput = 'output.mp4';

        if (musicClips.length > 0) {
            console.log('Processing background music with', musicClips.length, 'clips');

            // Process music clips
            const processedMusicClips: string[] = [];
            for (let i = 0; i < musicClips.length; i++) {
                const musicClip = musicClips[i];
                const blob = mediaBlobs.get(musicClip.mediaId);
                if (!blob) continue;

                const inputName = `music_input_${i}.mp3`;
                const outputName = `music_${i}.mp3`;

                await this.ffmpeg.writeFile(inputName, await fetchFile(blob));

                // Build audio filter for music
                const audioFilters: string[] = [];

                // Apply volume
                if (musicClip.volume !== 1) {
                    audioFilters.push(`volume=${musicClip.volume}`);
                }

                // Apply fade in
                if (musicClip.fadeIn && musicClip.fadeIn > 0) {
                    audioFilters.push(`afade=t=in:st=${musicClip.startTime}:d=${musicClip.fadeIn}`);
                }

                // Apply fade out
                if (musicClip.fadeOut && musicClip.fadeOut > 0) {
                    const fadeOutStart = musicClip.startTime + musicClip.duration - musicClip.fadeOut;
                    audioFilters.push(`afade=t=out:st=${fadeOutStart}:d=${musicClip.fadeOut}`);
                }

                const args: string[] = ['-i', inputName];

                // Apply trim
                if (musicClip.trimStart > 0) {
                    args.push('-ss', musicClip.trimStart.toString());
                }
                args.push('-t', musicClip.duration.toString());

                // Apply audio filters
                if (audioFilters.length > 0) {
                    args.push('-af', audioFilters.join(','));
                }

                args.push('-acodec', 'aac');
                args.push(outputName);

                await this.ffmpeg.exec(args);
                processedMusicClips.push(outputName);

                await this.ffmpeg.deleteFile(inputName);
            }

            // Concatenate music clips if multiple
            let musicOutput = 'music_final.mp3';
            if (processedMusicClips.length === 1) {
                musicOutput = processedMusicClips[0];
            } else if (processedMusicClips.length > 1) {
                const musicConcatList = processedMusicClips.map(clip => `file '${clip}'`).join('\n');
                await this.ffmpeg.writeFile('music_concat.txt', new TextEncoder().encode(musicConcatList));

                await this.ffmpeg.exec([
                    '-f', 'concat',
                    '-safe', '0',
                    '-i', 'music_concat.txt',
                    '-c', 'copy',
                    musicOutput
                ]);

                await this.ffmpeg.deleteFile('music_concat.txt');
                for (const clip of processedMusicClips) {
                    await this.ffmpeg.deleteFile(clip);
                }
            }

            // Apply audio ducking if there are audio clips with dialogue
            if (audioClips.length > 0 && musicOutput) {
                console.log('Applying audio ducking for', audioClips.length, 'dialogue clips');

                // Build volume filter with ducking
                // For each audio clip, reduce music volume by 50% during that time period
                const duckingFilters: string[] = [];

                audioClips.forEach((audioClip) => {
                    const duckStart = audioClip.startTime;
                    const duckEnd = audioClip.startTime + audioClip.duration;

                    // Use volume filter to duck the music during dialogue
                    // This creates a smooth volume reduction from full to 30% and back
                    duckingFilters.push(
                        `volume=enable='between(t,${duckStart},${duckEnd})':volume=0.3`
                    );
                });

                // Mix video audio with ducked music
                await this.ffmpeg.exec([
                    '-i', videoOutput,
                    '-i', musicOutput,
                    '-filter_complex',
                    `[1:a]${duckingFilters.join(',')}[music];[0:a][music]amix=inputs=2:duration=first:dropout_transition=2[audio]`,
                    '-map', '0:v',
                    '-map', '[audio]',
                    '-c:v', 'copy',
                    '-c:a', 'aac',
                    '-b:a', '192k',
                    finalOutput
                ]);

                // Cleanup music file
                await this.ffmpeg.deleteFile(musicOutput);
            } else {
                // Just mix music with video without ducking
                await this.ffmpeg.exec([
                    '-i', videoOutput,
                    '-i', musicOutput,
                    '-filter_complex', '[0:a][1:a]amix=inputs=2:duration=first:dropout_transition=2',
                    '-c:v', 'copy',
                    '-c:a', 'aac',
                    '-b:a', '192k',
                    finalOutput
                ]);

                await this.ffmpeg.deleteFile(musicOutput);
            }

            // Cleanup video concat file
            await this.ffmpeg.deleteFile(videoOutput);
        } else {
            // No music, just use the concatenated video
            finalOutput = videoOutput;
        }

        // Read final output
        const data = await this.ffmpeg.readFile(finalOutput);
        const outputBlob = new Blob([new Uint8Array(data as Uint8Array)], { type: `video/${settings.format}` });

        // Cleanup
        await this.ffmpeg.deleteFile(finalOutput);

        console.log('Export complete');
        return outputBlob;
    }

    /**
     * Convert GIF to MP4 video format
     */
    async convertGIFToVideo(
        gifFile: File,
        options: {
            loop?: number; // Number of times to loop (0 = infinite, default = 1)
            fps?: number; // Frame rate (default = 15)
            scale?: number; // Scale factor (default = 1)
        } = {}
    ): Promise<{ blob: Blob; duration: number; width: number; height: number }> {
        if (!this.loaded) await this.initialize();

        const { loop = 1, fps = 15, scale = 1 } = options;

        const inputName = 'input.gif';
        const outputName = 'output.mp4';

        // Write GIF file
        await this.ffmpeg.writeFile(inputName, await fetchFile(gifFile));

        // Build FFmpeg command
        const args: string[] = ['-i', inputName];

        // Set loop count (-1 = infinite in FFmpeg, 0 = no loop, n = n loops)
        if (loop === 0) {
            // Infinite loop - just loop once but make it long enough
            args.push('-stream_loop', '-1');
            args.push('-t', '10'); // Default 10 seconds for infinite loop
        } else if (loop > 1) {
            args.push('-stream_loop', (loop - 1).toString());
        }

        // Video filters
        const filters: string[] = [];

        // Scale if needed
        if (scale !== 1) {
            filters.push(`scale=iw*${scale}:ih*${scale}`);
        }

        // Ensure dimensions are divisible by 2 (required for H.264)
        filters.push('scale=trunc(iw/2)*2:trunc(ih/2)*2');

        // Set frame rate
        args.push('-r', fps.toString());

        // Apply filters
        if (filters.length > 0) {
            args.push('-vf', filters.join(','));
        }

        // Output settings
        args.push('-movflags', 'faststart'); // Enable fast start for web playback
        args.push('-pix_fmt', 'yuv420p'); // Ensure compatibility
        args.push('-c:v', 'libx264'); // Use H.264 codec
        args.push('-preset', 'fast'); // Fast encoding
        args.push('-crf', '23'); // Good quality
        args.push(outputName);

        // Execute conversion
        await this.ffmpeg.exec(args);

        // Read output
        const data = await this.ffmpeg.readFile(outputName);
        const blob = new Blob([new Uint8Array(data as Uint8Array)], { type: 'video/mp4' });

        // Get video metadata
        const video = document.createElement('video');
        const url = URL.createObjectURL(blob);
        video.src = url;

        const metadata = await new Promise<{ duration: number; width: number; height: number }>((resolve) => {
            video.onloadedmetadata = () => {
                resolve({
                    duration: video.duration,
                    width: video.videoWidth,
                    height: video.videoHeight
                });
                URL.revokeObjectURL(url);
            };
        });

        // Cleanup
        await this.ffmpeg.deleteFile(inputName);
        await this.ffmpeg.deleteFile(outputName);

        return { blob, ...metadata };
    }

    isLoaded(): boolean {
        return this.loaded;
    }

    getFFmpeg(): FFmpeg {
        return this.ffmpeg;
    }
}

export const ffmpegService = new FFmpegService();
