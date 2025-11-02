export interface TimelineMarker {
    id: string;
    time: number; // Position on timeline in seconds
    label: string;
    color: string;
    comment?: string;
    createdBy?: string;
    createdAt: number;
}

export type MarkerColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'orange';
