import { ChromaKeyParams, SegmentationResult } from '../types/backgroundRemoval';

/**
 * Service for chroma key (green screen) background removal
 * Uses canvas-based color keying for real-time performance
 */
export class ChromaKeyService {
    /**
     * Convert hex color to RGB object
     */
    private hexToRgb(hex: string): { r: number; g: number; b: number } {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 255, b: 0 }; // Default to green
    }

    /**
     * Calculate color distance between two colors
     */
    private colorDistance(c1: { r: number; g: number; b: number }, c2: { r: number; g: number; b: number }): number {
        const rDiff = c1.r - c2.r;
        const gDiff = c1.g - c2.g;
        const bDiff = c1.b - c2.b;
        return Math.sqrt(rDiff * rDiff + gDiff * gDiff + bDiff * bDiff);
    }

    /**
     * Apply chroma key to a video frame
     */
    applyChromaKey(
        imageData: ImageData,
        params: ChromaKeyParams
    ): SegmentationResult {
        const { keyColor, threshold, smoothing, feather } = params;
        const data = imageData.data;
        const width = imageData.width;
        const height = imageData.height;

        // Maximum possible color distance in RGB space
        const maxDistance = Math.sqrt(255 * 255 * 3);
        const thresholdDistance = threshold * maxDistance;
        const smoothingDistance = smoothing * maxDistance;

        // Create mask
        const mask = new ImageData(width, height);

        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            const distance = this.colorDistance({ r, g, b }, keyColor);

            let alpha = 255;

            if (distance <= thresholdDistance) {
                // Within threshold - make transparent
                alpha = 0;
            } else if (distance <= thresholdDistance + smoothingDistance) {
                // In smoothing range - gradual transparency
                const smoothFactor = (distance - thresholdDistance) / smoothingDistance;
                alpha = Math.floor(255 * smoothFactor);
            }

            // Apply alpha to original image
            data[i + 3] = alpha;

            // Store in mask (white = keep, black = remove)
            mask.data[i] = alpha;
            mask.data[i + 1] = alpha;
            mask.data[i + 2] = alpha;
            mask.data[i + 3] = 255;
        }

        // Apply edge feathering if requested
        if (feather > 0) {
            this.applyFeathering(data, width, height, feather);
        }

        return {
            mask,
            width,
            height,
            confidence: this.calculateConfidence(data)
        };
    }

    /**
     * Apply edge feathering to smooth transitions
     */
    private applyFeathering(data: Uint8ClampedArray, width: number, height: number, feather: number): void {
        const radius = Math.floor(feather);
        if (radius < 1) return;

        // Simple box blur on alpha channel
        const tempAlpha = new Uint8ClampedArray(width * height);

        // Copy alpha values
        for (let i = 0; i < data.length; i += 4) {
            tempAlpha[i / 4] = data[i + 3];
        }

        // Horizontal pass
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                let sum = 0;
                let count = 0;

                for (let dx = -radius; dx <= radius; dx++) {
                    const nx = x + dx;
                    if (nx >= 0 && nx < width) {
                        sum += tempAlpha[y * width + nx];
                        count++;
                    }
                }

                const idx = (y * width + x) * 4;
                data[idx + 3] = Math.floor(sum / count);
            }
        }
    }

    /**
     * Calculate confidence score for the segmentation
     */
    private calculateConfidence(data: Uint8ClampedArray): number {
        let transparentPixels = 0;
        let totalPixels = data.length / 4;

        for (let i = 3; i < data.length; i += 4) {
            if (data[i] < 128) {
                transparentPixels++;
            }
        }

        // Confidence is based on how much was removed
        // Higher confidence if we removed a reasonable amount (10-80%)
        const removalRatio = transparentPixels / totalPixels;

        if (removalRatio < 0.1 || removalRatio > 0.8) {
            return 0.5; // Low confidence if too little or too much removed
        }

        return 0.9; // High confidence for reasonable removal
    }

    /**
     * Replace background with a solid color
     */
    replaceWithColor(
        sourceData: ImageData,
        backgroundColor: string
    ): ImageData {
        const data = new Uint8ClampedArray(sourceData.data);
        const bg = this.hexToRgb(backgroundColor);

        for (let i = 0; i < data.length; i += 4) {
            const alpha = data[i + 3] / 255;

            if (alpha < 1) {
                // Blend with background color
                data[i] = Math.floor(data[i] * alpha + bg.r * (1 - alpha));
                data[i + 1] = Math.floor(data[i + 1] * alpha + bg.g * (1 - alpha));
                data[i + 2] = Math.floor(data[i + 2] * alpha + bg.b * (1 - alpha));
                data[i + 3] = 255; // Make opaque
            }
        }

        return new ImageData(data, sourceData.width, sourceData.height);
    }

    /**
     * Replace background with an image
     */
    replaceWithImage(
        sourceData: ImageData,
        backgroundImage: ImageData,
        scale: number = 1,
        position: { x: number; y: number } = { x: 0, y: 0 }
    ): ImageData {
        const data = new Uint8ClampedArray(sourceData.data);
        const width = sourceData.width;
        const height = sourceData.height;

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const idx = (y * width + x) * 4;
                const alpha = data[idx + 3] / 255;

                if (alpha < 1) {
                    // Calculate background image coordinates
                    const bgX = Math.floor((x - position.x) / scale);
                    const bgY = Math.floor((y - position.y) / scale);

                    if (bgX >= 0 && bgX < backgroundImage.width && bgY >= 0 && bgY < backgroundImage.height) {
                        const bgIdx = (bgY * backgroundImage.width + bgX) * 4;

                        // Blend foreground with background
                        data[idx] = Math.floor(data[idx] * alpha + backgroundImage.data[bgIdx] * (1 - alpha));
                        data[idx + 1] = Math.floor(data[idx + 1] * alpha + backgroundImage.data[bgIdx + 1] * (1 - alpha));
                        data[idx + 2] = Math.floor(data[idx + 2] * alpha + backgroundImage.data[bgIdx + 2] * (1 - alpha));
                        data[idx + 3] = 255;
                    }
                }
            }
        }

        return new ImageData(data, width, height);
    }

    /**
     * Replace background with blur effect
     */
    replaceWithBlur(
        sourceData: ImageData,
        blurRadius: number = 10
    ): ImageData {
        const data = new Uint8ClampedArray(sourceData.data);
        const width = sourceData.width;
        const height = sourceData.height;

        // Create blurred version of the image
        const blurred = this.applyBlur(sourceData, blurRadius);

        // Composite: use original where alpha is high, blurred where alpha is low
        for (let i = 0; i < data.length; i += 4) {
            const alpha = data[i + 3] / 255;

            if (alpha < 1) {
                // Blend with blurred version
                data[i] = Math.floor(data[i] * alpha + blurred.data[i] * (1 - alpha));
                data[i + 1] = Math.floor(data[i + 1] * alpha + blurred.data[i + 1] * (1 - alpha));
                data[i + 2] = Math.floor(data[i + 2] * alpha + blurred.data[i + 2] * (1 - alpha));
                data[i + 3] = 255;
            }
        }

        return new ImageData(data, width, height);
    }

    /**
     * Apply gaussian blur to image data
     */
    private applyBlur(imageData: ImageData, radius: number): ImageData {
        const data = new Uint8ClampedArray(imageData.data);
        const width = imageData.width;
        const height = imageData.height;
        const r = Math.floor(radius);

        // Simple box blur (fast approximation of gaussian)
        for (let channel = 0; channel < 3; channel++) {
            // Horizontal pass
            for (let y = 0; y < height; y++) {
                for (let x = 0; x < width; x++) {
                    let sum = 0;
                    let count = 0;

                    for (let dx = -r; dx <= r; dx++) {
                        const nx = x + dx;
                        if (nx >= 0 && nx < width) {
                            const idx = (y * width + nx) * 4 + channel;
                            sum += imageData.data[idx];
                            count++;
                        }
                    }

                    const idx = (y * width + x) * 4 + channel;
                    data[idx] = Math.floor(sum / count);
                }
            }
        }

        return new ImageData(data, width, height);
    }

    /**
     * Process video frame and return result
     */
    async processFrame(
        canvas: HTMLCanvasElement,
        video: HTMLVideoElement,
        params: ChromaKeyParams,
        backgroundType: 'none' | 'color' | 'image' | 'blur',
        backgroundData?: any
    ): Promise<void> {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Draw current video frame
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Get image data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        // Apply chroma key
        this.applyChromaKey(imageData, params);

        // Replace background based on type
        let result = imageData;

        switch (backgroundType) {
            case 'color':
                result = this.replaceWithColor(imageData, backgroundData || '#FFFFFF');
                break;
            case 'image':
                if (backgroundData) {
                    result = this.replaceWithImage(imageData, backgroundData);
                }
                break;
            case 'blur':
                result = this.replaceWithBlur(imageData, backgroundData || 10);
                break;
            case 'none':
                // Keep transparent
                break;
        }

        // Draw result back to canvas
        ctx.putImageData(result, 0, 0);
    }
}

// Export singleton instance
export const chromaKeyService = new ChromaKeyService();
