import React from 'react';
import { MediaItem } from '../../types/media';
import { useMediaStore } from '../../stores/mediaStore';
import { formatTime, formatFileSize } from '../../utils/helpers';

interface MediaItemProps {
    item: MediaItem;
}

export const MediaItemComponent: React.FC<MediaItemProps> = ({ item }) => {
    const { selectMedia, selectedMediaId, removeMediaItem } = useMediaStore();

    const isSelected = selectedMediaId === item.id;

    const handleDragStart = (e: React.DragEvent) => {
        e.dataTransfer.setData('mediaItem', JSON.stringify(item));
        e.dataTransfer.effectAllowed = 'copy';
    };

    const getTypeIcon = () => {
        switch (item.type) {
            case 'video':
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                    </svg>
                );
            case 'audio':
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                    </svg>
                );
            case 'image':
            case 'gif':
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                    </svg>
                );
        }
    };

    return (
        <div
            onClick={() => selectMedia(item.id)}
            draggable
            onDragStart={handleDragStart}
            className={`
        relative rounded-lg overflow-hidden cursor-pointer
        transition-all duration-200 group
        ${isSelected
                    ? 'ring-2 ring-primary-500 shadow-lg'
                    : 'hover:shadow-md'
                }
      `}
        >
            {/* Thumbnail */}
            <div className="aspect-video bg-gray-900 relative">
                <img
                    src={item.thumbnail}
                    alt={item.name}
                    className="w-full h-full object-cover"
                />
                <div className="absolute top-2 left-2 bg-black/70 text-white px-2 py-1 rounded flex items-center gap-1 text-xs">
                    {getTypeIcon()}
                    <span>{item.type.toUpperCase()}</span>
                </div>
                <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                    {formatTime(item.duration)}
                </div>
            </div>

            {/* Info */}
            <div className="p-3 bg-white dark:bg-gray-800">
                <h3 className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
                    {item.name}
                </h3>
                <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500">
                        {item.metadata.width > 0 && `${item.metadata.width}x${item.metadata.height}`}
                    </span>
                    <span className="text-xs text-gray-500">
                        {formatFileSize(item.blob.size)}
                    </span>
                </div>
            </div>

            {/* Delete button */}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    removeMediaItem(item.id);
                }}
                className="
          absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded
          opacity-0 group-hover:opacity-100 transition-opacity
          hover:bg-red-600
        "
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
};
