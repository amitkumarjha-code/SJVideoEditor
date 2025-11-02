import { useEffect } from 'react';
import { useProjectStore } from '../stores/projectStore';

/**
 * Hook to warn user before leaving page with unsaved changes
 */
export const useUnsavedChangesWarning = () => {
    const isDirty = useProjectStore((state) => state.isDirty);

    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = ''; // Chrome requires returnValue to be set
                return 'You have unsaved changes. Are you sure you want to leave?';
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [isDirty]);
};
