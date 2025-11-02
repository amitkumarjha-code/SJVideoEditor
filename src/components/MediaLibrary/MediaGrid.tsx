import React from 'react';
import { useMediaStore } from '../../stores/mediaStore';
import { MediaItemComponent } from './MediaItem';
import { UploadZone } from './UploadZone';

export const MediaGrid: React.FC = () => {
    const { mediaItems, isUploading, uploadProgress } = useMediaStore();

    return (
        <div className="h-full flex flex-col p-4 bg-gray-50 dark:bg-gray-900">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Media Library
                </h2>
                <span className="text-sm text-gray-500">
                    {mediaItems.length} {mediaItems.length === 1 ? 'item' : 'items'}
                </span>
            </div>

            <div className="mb-4">
                <UploadZone />
                {isUploading && (
                    <div className="mt-2">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${uploadProgress}%` }}
                            />
                        </div>
                        <p className="text-sm text-gray-600 mt-1 text-center">
                            Processing... {uploadProgress}%
                        </p>
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-y-auto">
                {mediaItems.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        <p>No media files yet. Upload some to get started!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {mediaItems.map((item) => (
                            <MediaItemComponent key={item.id} item={item} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
