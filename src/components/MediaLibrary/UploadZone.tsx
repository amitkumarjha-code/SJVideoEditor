import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useMediaStore } from '../../stores/mediaStore';
import { useNotification } from '../../contexts/NotificationContext';
import { ffmpegService } from '../../services/ffmpegService';
import { AudioWaveformService } from '../../services/audioWaveformService';
import { generateId } from '../../utils/helpers';
import { MediaItem, MediaType, WaveformData } from '../../types/media';

export const UploadZone: React.FC = () => {
    const { addMediaItem, setUploading, setUploadProgress } = useMediaStore();
    const { showSuccess, showError } = useNotification();

    const processFile = async (file: File): Promise<void> => {
        setUploading(true);
        setUploadProgress(0);

        try {
            const url = URL.createObjectURL(file);
            let duration = 0;
            let thumbnail = '';
            let type: MediaType = 'video';

            // Determine media type
            if (file.type.startsWith('video/')) {
                type = file.type.includes('gif') ? 'gif' : 'video';

                // Get video duration and metadata
                const video = document.createElement('video');
                video.src = url;

                await new Promise<void>((resolve) => {
                    video.onloadedmetadata = () => {
                        duration = video.duration;
                        resolve();
                    };
                    video.onerror = () => {
                        console.error('Failed to load video metadata');
                        resolve();
                    };
                });

                setUploadProgress(50);

                // Generate thumbnail using canvas (fallback if FFmpeg not available)
                try {
                    if (ffmpegService.isLoaded()) {
                        console.log('Using FFmpeg for thumbnail...');
                        thumbnail = await ffmpegService.extractThumbnail(file, 1);
                    } else {
                        console.log('Using Canvas for thumbnail...');
                        // Use canvas to create thumbnail from video
                        video.currentTime = Math.min(1, duration / 2);
                        await new Promise((resolve, reject) => {
                            const timeout = setTimeout(() => {
                                reject(new Error('Seek timeout'));
                            }, 3000);
                            video.onseeked = () => {
                                clearTimeout(timeout);
                                resolve(null);
                            };
                            video.onerror = () => {
                                clearTimeout(timeout);
                                reject(new Error('Seek error'));
                            };
                        });
                        const canvas = document.createElement('canvas');
                        canvas.width = 320;
                        canvas.height = (320 * video.videoHeight) / video.videoWidth || 180;
                        const ctx = canvas.getContext('2d');
                        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
                        thumbnail = canvas.toDataURL('image/jpeg');
                        console.log('✅ Thumbnail generated');
                    }
                } catch (error) {
                    console.error('Thumbnail generation failed:', error);
                    thumbnail = url; // Fallback to video URL
                }

            } else if (file.type.startsWith('audio/')) {
                type = 'audio';
                const audio = document.createElement('audio');
                audio.src = url;

                await new Promise<void>((resolve) => {
                    audio.onloadedmetadata = () => {
                        duration = audio.duration;
                        resolve();
                    };
                    audio.onerror = () => {
                        console.error('Failed to load audio metadata');
                        resolve();
                    };
                });

                setUploadProgress(50);

                // Generate waveform for audio files
                let waveformData: WaveformData | undefined;
                try {
                    console.log('Generating waveform...');
                    waveformData = await AudioWaveformService.generateWaveform(file, 200);
                    console.log('✅ Waveform generated');
                } catch (error) {
                    console.error('Waveform generation failed:', error);
                }

                setUploadProgress(65);

                // Use a simple colored div as thumbnail for audio
                const canvas = document.createElement('canvas');
                canvas.width = 320;
                canvas.height = 320;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.fillStyle = '#10b981';
                    ctx.fillRect(0, 0, 320, 320);
                    ctx.fillStyle = '#ffffff';
                    ctx.font = 'bold 48px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText('🎵', 160, 180);
                }
                thumbnail = canvas.toDataURL('image/png');

                // Store waveform data with media item
                setUploadProgress(75);

                const mediaItem: MediaItem = {
                    id: generateId(),
                    name: file.name,
                    type,
                    url,
                    blob: file,
                    duration,
                    thumbnail,
                    metadata: { width: 0, height: 0, fps: 0, hasAudio: true },
                    waveform: waveformData,
                    createdAt: Date.now()
                };

                addMediaItem(mediaItem);
                setUploadProgress(100);
                showSuccess(`${file.name} added successfully!`);
                setUploading(false);
                setUploadProgress(0);
                return; // Exit early for audio files
            } else if (file.type.startsWith('image/')) {
                type = 'image';
                duration = 5; // Default 5 seconds for images
                thumbnail = url;
            }

            setUploadProgress(75);

            // Get metadata (fallback to basic values if FFmpeg not available)
            let metadata = { width: 0, height: 0, fps: 0, hasAudio: false };
            if (type === 'video' && ffmpegService.isLoaded()) {
                try {
                    console.log('Extracting video metadata...');
                    metadata = await ffmpegService.getVideoMetadata(file);
                    console.log('✅ Metadata extracted:', metadata);
                } catch (error) {
                    console.error('Failed to get video metadata:', error);
                }
            }

            console.log('Creating media item...');

            const mediaItem: MediaItem = {
                id: generateId(),
                name: file.name,
                type,
                url,
                blob: file,
                duration,
                thumbnail,
                metadata,
                createdAt: Date.now()
            };

            addMediaItem(mediaItem);
            setUploadProgress(100);
            showSuccess(`${file.name} added successfully!`);

        } catch (error) {
            console.error('Error processing file:', error);
            showError(`Failed to process ${file.name}. Please try again.`);
        } finally {
            setUploading(false);
            setUploadProgress(0);
        }
    };

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        for (const file of acceptedFiles) {
            await processFile(file);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'video/*': ['.mp4', '.webm', '.mov', '.avi'],
            'audio/*': ['.mp3', '.wav', '.aac'],
            'image/*': ['.jpg', '.jpeg', '.png', '.gif']
        },
        multiple: true
    });

    return (
        <div
            {...getRootProps()}
            className={`
        border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
        transition-colors duration-200
        ${isDragActive
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-300 dark:border-gray-700 hover:border-primary-400'
                }
      `}
        >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-3">
                <svg
                    className="w-12 h-12 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                </svg>
                {isDragActive ? (
                    <p className="text-lg font-medium text-primary-600">Drop files here...</p>
                ) : (
                    <>
                        <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
                            Drag & drop media files here
                        </p>
                        <p className="text-sm text-gray-500">
                            or click to browse (supports video, audio, and images)
                        </p>
                    </>
                )}
            </div>
        </div>
    );
};
