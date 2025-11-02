import React, { useState } from 'react';
import { TEXT_STYLE_PRESETS } from '../../types/presets';

interface TextStylePresetsProps {
    onApplyPreset: (style: any) => void;
}

export const TextStylePresets: React.FC<TextStylePresetsProps> = ({ onApplyPreset }) => {
    const [selectedCategory, setSelectedCategory] = useState<string>('modern');

    const categories = ['modern', 'classic', 'creative', 'social', 'professional'];
    const filteredPresets = TEXT_STYLE_PRESETS.filter(p => p.category === selectedCategory);

    return (
        <div className="space-y-4">
            <div>
                <h3 className="text-sm font-medium text-gray-300 mb-3">Text Style Presets</h3>

                {/* Category Tabs */}
                <div className="flex gap-2 mb-4 overflow-x-auto">
                    {categories.map(category => (
                        <button
                            key={category}
                            onClick={() => setSelectedCategory(category)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${selectedCategory === category
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                }`}
                        >
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Preset Grid */}
                <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto">
                    {filteredPresets.map(preset => (
                        <button
                            key={preset.id}
                            onClick={() => onApplyPreset(preset.style)}
                            className="text-left p-4 bg-gray-800 hover:bg-gray-700 rounded-lg border border-gray-700 hover:border-primary-600 transition-colors"
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div>
                                    <div className="text-sm font-medium text-white">
                                        {preset.name}
                                    </div>
                                    <div className="text-xs text-gray-400 mt-1">
                                        {preset.description}
                                    </div>
                                </div>
                            </div>

                            {/* Preview */}
                            <div
                                className="mt-3 p-3 bg-gray-900 rounded text-center"
                                style={{
                                    fontFamily: preset.style.fontFamily,
                                    fontSize: `${Math.min(preset.style.fontSize || 24, 24)}px`,
                                    fontWeight: preset.style.fontWeight,
                                    color: preset.style.color,
                                    textShadow: preset.style.shadow
                                }}
                            >
                                Sample Text
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
