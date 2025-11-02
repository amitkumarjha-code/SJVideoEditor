import React from 'react';
import { ProjectMetadata } from '../../types/project';
import { ProjectService } from '../../services/projectService';
import { useNotification } from '../../contexts/NotificationContext';

interface ProjectsListDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onProjectSelect: (projectId: string) => void;
}

export const ProjectsListDialog: React.FC<ProjectsListDialogProps> = ({ isOpen, onClose, onProjectSelect }) => {
    const { showSuccess, showError } = useNotification();
    const [projects, setProjects] = React.useState<ProjectMetadata[]>([]);

    React.useEffect(() => {
        if (isOpen) {
            loadProjects();
        }
    }, [isOpen]);

    const loadProjects = () => {
        const list = ProjectService.getProjectsList();
        setProjects(list);
    };

    const handleDelete = (projectId: string, projectName: string) => {
        const confirm = window.confirm(`Delete project "${projectName}"?`);
        if (!confirm) return;

        try {
            ProjectService.deleteProject(projectId);
            showSuccess('Project deleted');
            loadProjects();
        } catch (error) {
            showError('Failed to delete project');
        }
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        const now = Date.now();
        const diff = now - timestamp;
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(hours / 24);

        if (hours < 24) return date.toLocaleTimeString();
        if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
        return date.toLocaleDateString();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg border border-gray-700 shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col">
                <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white">Open Project</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                    {projects.length === 0 ? (
                        <div className="text-center py-12">
                            <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                            </svg>
                            <p className="text-gray-400 text-lg">No saved projects yet</p>
                            <p className="text-gray-500 text-sm mt-2">Projects you save will appear here</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {projects.map((project) => (
                                <div
                                    key={project.id}
                                    className="bg-gray-700/50 rounded-lg p-4 hover:bg-gray-700 transition-colors cursor-pointer group"
                                    onClick={() => {
                                        onProjectSelect(project.id);
                                        onClose();
                                    }}
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-medium text-white truncate">{project.name}</h3>
                                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                                                <span>Created: {formatDate(project.createdAt)}</span>
                                                <span>•</span>
                                                <span>Modified: {formatDate(project.updatedAt)}</span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDelete(project.id, project.name);
                                            }}
                                            className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all p-2"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-gray-700 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};
