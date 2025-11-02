import { create } from 'zustand';
import { MediaItem } from '../types/media';

interface MediaStore {
    mediaItems: MediaItem[];
    selectedMediaId: string | null;
    isUploading: boolean;
    uploadProgress: number;

    // Actions
    addMediaItem: (item: MediaItem) => void;
    removeMediaItem: (id: string) => void;
    selectMedia: (id: string | null) => void;
    setUploadProgress: (progress: number) => void;
    setUploading: (isUploading: boolean) => void;
    clearAllMedia: () => void;
}

export const useMediaStore = create<MediaStore>((set) => ({
    mediaItems: [],
    selectedMediaId: null,
    isUploading: false,
    uploadProgress: 0,

    addMediaItem: (item) =>
        set((state) => ({
            mediaItems: [...state.mediaItems, item]
        })),

    removeMediaItem: (id) =>
        set((state) => ({
            mediaItems: state.mediaItems.filter(item => item.id !== id),
            selectedMediaId: state.selectedMediaId === id ? null : state.selectedMediaId
        })),

    selectMedia: (id) =>
        set({ selectedMediaId: id }),

    setUploadProgress: (progress) =>
        set({ uploadProgress: progress }),

    setUploading: (isUploading) =>
        set({ isUploading }),

    clearAllMedia: () =>
        set({ mediaItems: [], selectedMediaId: null })
}));
