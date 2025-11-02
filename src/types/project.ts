export interface ProjectMetadata {
    id: string;
    name: string;
    createdAt: number;
    updatedAt: number;
    version: string;
    thumbnail?: string;
}

export interface ProjectData {
    metadata: ProjectMetadata;
    timeline: any; // Timeline state from timelineStore
    media: any[]; // Media items from mediaStore
    settings: any; // Export settings from editorStore
}

export interface AutoSaveConfig {
    enabled: boolean;
    interval: number; // in milliseconds
    maxVersions: number;
}
