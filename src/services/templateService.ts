/**
 * Template Service
 * Manages saving, loading, and organizing templates
 */

import {
    Template,
    TemplateCollection,
    TemplateFilterOptions,
    TemplateSortBy,
    TemplateSortOrder,
    TemplateStats,
    TemplateValidationResult,
    TemplateExportData,
    BUILTIN_TEMPLATE_IDS
} from '../types/template';
import { builtInTemplates } from './builtInTemplates';

const STORAGE_KEY_TEMPLATES = 'video-editor-templates';
const STORAGE_KEY_COLLECTIONS = 'video-editor-template-collections';
const STORAGE_KEY_STATS = 'video-editor-template-stats';
const TEMPLATE_VERSION = '1.0.0';

class TemplateService {
    /**
     * Get all templates (built-in + custom)
     */
    getAllTemplates(): Template[] {
        const customTemplates = this.getCustomTemplates();
        return [...builtInTemplates, ...customTemplates];
    }

    /**
     * Get custom templates only
     */
    getCustomTemplates(): Template[] {
        try {
            const stored = localStorage.getItem(STORAGE_KEY_TEMPLATES);
            if (!stored) return [];
            return JSON.parse(stored);
        } catch (error) {
            console.error('Error loading custom templates:', error);
            return [];
        }
    }

    /**
     * Get template by ID
     */
    getTemplate(id: string): Template | null {
        const templates = this.getAllTemplates();
        return templates.find(t => t.id === id) || null;
    }

    /**
     * Save a custom template
     */
    saveTemplate(template: Omit<Template, 'id' | 'createdAt' | 'updatedAt' | 'isBuiltIn'>): Template {
        const newTemplate: Template = {
            ...template,
            id: this.generateId(),
            createdAt: Date.now(),
            updatedAt: Date.now(),
            isBuiltIn: false
        } as Template;

        const customTemplates = this.getCustomTemplates();
        customTemplates.push(newTemplate);
        localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(customTemplates));

        return newTemplate;
    }

    /**
     * Update an existing template
     */
    updateTemplate(id: string, updates: Partial<Omit<Template, 'id' | 'isBuiltIn'>>): boolean {
        const customTemplates = this.getCustomTemplates();
        const index = customTemplates.findIndex(t => t.id === id);

        if (index === -1) {
            console.error('Template not found or is built-in');
            return false;
        }

        const updated = {
            ...customTemplates[index],
            ...updates,
            id: customTemplates[index].id, // Preserve ID
            isBuiltIn: false, // Preserve isBuiltIn
            updatedAt: Date.now()
        };

        customTemplates[index] = updated as Template;

        localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(customTemplates));
        return true;
    }

    /**
     * Delete a custom template
     */
    deleteTemplate(id: string): boolean {
        const customTemplates = this.getCustomTemplates();
        const filteredTemplates = customTemplates.filter(t => t.id !== id);

        if (filteredTemplates.length === customTemplates.length) {
            return false; // Template not found
        }

        localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(filteredTemplates));
        return true;
    }

    /**
     * Duplicate a template
     */
    duplicateTemplate(id: string): Template | null {
        const template = this.getTemplate(id);
        if (!template) return null;

        const duplicated = {
            ...template,
            name: `${template.name} (Copy)`,
            isBuiltIn: false
        };

        delete (duplicated as any).id;
        delete (duplicated as any).createdAt;
        delete (duplicated as any).updatedAt;

        return this.saveTemplate(duplicated as any);
    }

    /**
     * Filter templates
     */
    filterTemplates(options: TemplateFilterOptions): Template[] {
        let templates = this.getAllTemplates();

        if (options.type) {
            templates = templates.filter(t => t.type === options.type);
        }

        if (options.category) {
            templates = templates.filter(t => t.category === options.category);
        }

        if (options.tags && options.tags.length > 0) {
            templates = templates.filter(t =>
                options.tags!.some(tag => t.tags.includes(tag))
            );
        }

        if (options.searchQuery) {
            const query = options.searchQuery.toLowerCase();
            templates = templates.filter(t =>
                t.name.toLowerCase().includes(query) ||
                t.description?.toLowerCase().includes(query) ||
                t.tags.some(tag => tag.toLowerCase().includes(query))
            );
        }

        if (options.isBuiltIn !== undefined) {
            templates = templates.filter(t => t.isBuiltIn === options.isBuiltIn);
        }

        return templates;
    }

    /**
     * Sort templates
     */
    sortTemplates(
        templates: Template[],
        sortBy: TemplateSortBy = 'name',
        order: TemplateSortOrder = 'asc'
    ): Template[] {
        const sorted = [...templates].sort((a, b) => {
            let comparison = 0;

            switch (sortBy) {
                case 'name':
                    comparison = a.name.localeCompare(b.name);
                    break;
                case 'createdAt':
                    comparison = a.createdAt - b.createdAt;
                    break;
                case 'updatedAt':
                    comparison = a.updatedAt - b.updatedAt;
                    break;
                case 'category':
                    comparison = a.category.localeCompare(b.category);
                    break;
            }

            return order === 'asc' ? comparison : -comparison;
        });

        return sorted;
    }

    /**
     * Get template collections
     */
    getCollections(): TemplateCollection[] {
        try {
            const stored = localStorage.getItem(STORAGE_KEY_COLLECTIONS);
            if (!stored) return [];
            return JSON.parse(stored);
        } catch (error) {
            console.error('Error loading collections:', error);
            return [];
        }
    }

    /**
     * Save a collection
     */
    saveCollection(collection: Omit<TemplateCollection, 'id' | 'createdAt' | 'updatedAt'>): TemplateCollection {
        const newCollection: TemplateCollection = {
            ...collection,
            id: this.generateId(),
            createdAt: Date.now(),
            updatedAt: Date.now()
        };

        const collections = this.getCollections();
        collections.push(newCollection);
        localStorage.setItem(STORAGE_KEY_COLLECTIONS, JSON.stringify(collections));

        return newCollection;
    }

    /**
     * Delete a collection
     */
    deleteCollection(id: string): boolean {
        const collections = this.getCollections();
        const filteredCollections = collections.filter(c => c.id !== id);

        if (filteredCollections.length === collections.length) {
            return false;
        }

        localStorage.setItem(STORAGE_KEY_COLLECTIONS, JSON.stringify(filteredCollections));
        return true;
    }

    /**
     * Record template usage
     */
    recordUsage(templateId: string): void {
        const stats = this.getStats(templateId);
        stats.usageCount++;
        stats.lastUsed = Date.now();
        this.saveStats(stats);
    }

    /**
     * Get template usage statistics
     */
    getStats(templateId: string): TemplateStats {
        try {
            const stored = localStorage.getItem(STORAGE_KEY_STATS);
            if (!stored) {
                return this.createDefaultStats(templateId);
            }

            const allStats: Record<string, TemplateStats> = JSON.parse(stored);
            return allStats[templateId] || this.createDefaultStats(templateId);
        } catch (error) {
            console.error('Error loading stats:', error);
            return this.createDefaultStats(templateId);
        }
    }

    /**
     * Save template statistics
     */
    private saveStats(stats: TemplateStats): void {
        try {
            const stored = localStorage.getItem(STORAGE_KEY_STATS);
            const allStats: Record<string, TemplateStats> = stored ? JSON.parse(stored) : {};
            allStats[stats.templateId] = stats;
            localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(allStats));
        } catch (error) {
            console.error('Error saving stats:', error);
        }
    }

    /**
     * Get most used templates
     */
    getMostUsed(limit: number = 5): Template[] {
        const templates = this.getAllTemplates();
        const templatesWithStats = templates.map(template => ({
            template,
            stats: this.getStats(template.id)
        }));

        templatesWithStats.sort((a, b) => b.stats.usageCount - a.stats.usageCount);

        return templatesWithStats.slice(0, limit).map(item => item.template);
    }

    /**
     * Get recently used templates
     */
    getRecentlyUsed(limit: number = 5): Template[] {
        const templates = this.getAllTemplates();
        const templatesWithStats = templates.map(template => ({
            template,
            stats: this.getStats(template.id)
        }));

        templatesWithStats.sort((a, b) => b.stats.lastUsed - a.stats.lastUsed);

        return templatesWithStats
            .filter(item => item.stats.usageCount > 0)
            .slice(0, limit)
            .map(item => item.template);
    }

    /**
     * Validate template
     */
    validateTemplate(template: Template): TemplateValidationResult {
        const errors: string[] = [];
        const warnings: string[] = [];

        // Basic validation
        if (!template.name || template.name.trim().length === 0) {
            errors.push('Template name is required');
        }

        if (!template.category) {
            errors.push('Template category is required');
        }

        if (!template.type) {
            errors.push('Template type is required');
        }

        // Type-specific validation
        switch (template.type) {
            case 'project':
                if (!template.config?.resolution) {
                    errors.push('Project template must have resolution');
                }
                if (!template.config?.fps) {
                    errors.push('Project template must have FPS');
                }
                break;

            case 'effect':
                if (!template.effects || template.effects.length === 0) {
                    errors.push('Effect preset must have at least one effect');
                }
                break;

            case 'transition':
                if (!template.transition) {
                    errors.push('Transition preset must have transition config');
                }
                break;

            case 'caption':
                if (!template.style) {
                    errors.push('Caption template must have style');
                }
                break;

            case 'export':
                if (!template.settings) {
                    errors.push('Export preset must have settings');
                }
                break;
        }

        // Warnings
        if (!template.description) {
            warnings.push('Template description is recommended');
        }

        if (template.tags.length === 0) {
            warnings.push('Adding tags helps with discoverability');
        }

        if (!template.thumbnail) {
            warnings.push('Adding a thumbnail improves user experience');
        }

        return {
            isValid: errors.length === 0,
            errors,
            warnings
        };
    }

    /**
     * Export templates
     */
    exportTemplates(templateIds?: string[]): TemplateExportData {
        let templates = this.getAllTemplates();

        if (templateIds && templateIds.length > 0) {
            templates = templates.filter(t => templateIds.includes(t.id));
        }

        return {
            version: TEMPLATE_VERSION,
            exportedAt: Date.now(),
            templates
        };
    }

    /**
     * Import templates
     */
    importTemplates(data: TemplateExportData): { success: number; failed: number; errors: string[] } {
        const results = {
            success: 0,
            failed: 0,
            errors: [] as string[]
        };

        for (const template of data.templates) {
            try {
                // Validate template
                const validation = this.validateTemplate(template);
                if (!validation.isValid) {
                    results.failed++;
                    results.errors.push(`${template.name}: ${validation.errors.join(', ')}`);
                    continue;
                }

                // Save template (removing id to create new one)
                const templateData = { ...template };
                delete (templateData as any).id;
                delete (templateData as any).createdAt;
                delete (templateData as any).updatedAt;
                delete (templateData as any).isBuiltIn;

                this.saveTemplate(templateData as any);
                results.success++;
            } catch (error) {
                results.failed++;
                results.errors.push(`${template.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        }

        return results;
    }

    /**
     * Clear all custom templates
     */
    clearAllCustomTemplates(): void {
        localStorage.removeItem(STORAGE_KEY_TEMPLATES);
        localStorage.removeItem(STORAGE_KEY_STATS);
    }

    /**
     * Generate unique ID
     */
    private generateId(): string {
        return `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Create default stats for a template
     */
    private createDefaultStats(templateId: string): TemplateStats {
        return {
            templateId,
            usageCount: 0,
            lastUsed: 0
        };
    }
}

export const templateService = new TemplateService();
