import React, { useState } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { FilterEffect } from '../../types/timeline';
import { EFFECT_PRESETS as EFFECT_TEMPLATE_PRESETS } from '../../types/presets';
import { generateId } from '../../utils/helpers';

interface EffectsPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

type EffectType = 'brightness' | 'contrast' | 'saturation' | 'blur' | 'grayscale' | 'sepia' | 'hue-rotate' | 'invert';

interface EffectPreset {
    type: EffectType;
    name: string;
    description: string;
    defaultIntensity: number;
    min: number;
    max: number;
    unit: string;
}

const EFFECT_CONTROLS: Record<EffectType, EffectPreset> = {
    brightness: {
        type: 'brightness',
        name: 'Brightness',
        description: 'Adjust brightness',
        defaultIntensity: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    contrast: {
        type: 'contrast',
        name: 'Contrast',
        description: 'Adjust contrast',
        defaultIntensity: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    saturation: {
        type: 'saturation',
        name: 'Saturation',
        description: 'Adjust color saturation',
        defaultIntensity: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    blur: {
        type: 'blur',
        name: 'Blur',
        description: 'Apply blur',
        defaultIntensity: 0,
        min: 0,
        max: 20,
        unit: 'px'
    },
    grayscale: {
        type: 'grayscale',
        name: 'Grayscale',
        description: 'Black and white',
        defaultIntensity: 100,
        min: 0,
        max: 100,
        unit: '%'
    },
    sepia: {
        type: 'sepia',
        name: 'Sepia',
        description: 'Vintage sepia tone',
        defaultIntensity: 100,
        min: 0,
        max: 100,
        unit: '%'
    },
    'hue-rotate': {
        type: 'hue-rotate',
        name: 'Hue Rotate',
        description: 'Rotate colors',
        defaultIntensity: 0,
        min: 0,
        max: 360,
        unit: 'deg'
    },
    invert: {
        type: 'invert',
        name: 'Invert',
        description: 'Invert colors',
        defaultIntensity: 100,
        min: 0,
        max: 100,
        unit: '%'
    }
};

export const EffectsPanel: React.FC<EffectsPanelProps> = ({ isOpen, onClose }) => {
    const { selectedClipId, timeline, addEffect, removeEffect, updateEffect, toggleEffect } = useTimelineStore();
    const [selectedEffectType, setSelectedEffectType] = useState<EffectType>('brightness');
    const [showPresets, setShowPresets] = useState(false);

    if (!isOpen) return null;

    // Find the selected clip
    let selectedClip = null;
    for (const track of timeline.tracks) {
        const clip = track.clips.find(c => c.id === selectedClipId);
        if (clip) {
            selectedClip = clip;
            break;
        }
    }

    if (!selectedClip) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-gray-800 rounded-lg shadow-xl p-6 max-w-md mx-4">
                    <p className="text-white mb-4">Please select a clip to apply effects</p>
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg"
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    }

    const activeEffects = selectedClip.effects.filter((e): e is FilterEffect => 'id' in e);
    const selectedPreset = EFFECT_CONTROLS[selectedEffectType];

    const handleAddEffect = () => {
        const newEffect: FilterEffect = {
            id: generateId(),
            type: selectedEffectType,
            intensity: selectedPreset.defaultIntensity,
            enabled: true
        };
        addEffect(selectedClipId!, newEffect);
    };

    const handleRemoveEffect = (effectId: string) => {
        removeEffect(selectedClipId!, effectId);
    };

    const handleIntensityChange = (effectId: string, intensity: number) => {
        updateEffect(selectedClipId!, effectId, { intensity });
    };

    const handleToggleEffect = (effectId: string) => {
        toggleEffect(selectedClipId!, effectId);
    };

    const handleApplyPreset = (presetId: string) => {
        const preset = EFFECT_TEMPLATE_PRESETS.find(p => p.id === presetId);
        if (!preset) return;

        // Remove all existing filter effects
        activeEffects.forEach(effect => {
            removeEffect(selectedClipId!, effect.id);
        });

        // Add all effects from the preset
        preset.effects.forEach(effectTemplate => {
            const newEffect: FilterEffect = {
                id: generateId(),
                ...effectTemplate
            };
            addEffect(selectedClipId!, newEffect);
        });

        setShowPresets(false);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-700">
                    <h2 className="text-2xl font-bold text-white">Video Effects</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                    {/* Preset Templates */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-medium text-gray-300">
                                Effect Presets
                            </label>
                            <button
                                onClick={() => setShowPresets(!showPresets)}
                                className="text-xs text-primary-400 hover:text-primary-300"
                            >
                                {showPresets ? 'Hide' : 'Show All'}
                            </button>
                        </div>

                        {showPresets && (
                            <div className="space-y-3 mb-4">
                                {['cinematic', 'vintage', 'artistic', 'mood', 'color'].map(category => {
                                    const categoryPresets = EFFECT_TEMPLATE_PRESETS.filter(p => p.category === category);
                                    if (categoryPresets.length === 0) return null;

                                    return (
                                        <div key={category}>
                                            <h4 className="text-xs font-medium text-gray-400 uppercase mb-2">
                                                {category}
                                            </h4>
                                            <div className="grid grid-cols-2 gap-2">
                                                {categoryPresets.map(preset => (
                                                    <button
                                                        key={preset.id}
                                                        onClick={() => handleApplyPreset(preset.id)}
                                                        className="text-left p-3 bg-gray-900 hover:bg-gray-800 rounded-lg border border-gray-700 hover:border-primary-600 transition-colors"
                                                    >
                                                        <div className="text-sm font-medium text-white">
                                                            {preset.name}
                                                        </div>
                                                        <div className="text-xs text-gray-400 mt-1">
                                                            {preset.description}
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-700"></div>

                    {/* Effect Selector */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Select Effect Type
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            {Object.values(EFFECT_CONTROLS).map(preset => (
                                <button
                                    key={preset.type}
                                    onClick={() => setSelectedEffectType(preset.type)}
                                    className={`py-2 px-4 rounded-lg border transition-colors ${selectedEffectType === preset.type
                                            ? 'bg-primary-600 border-primary-600 text-white'
                                            : 'bg-gray-900 border-gray-700 text-gray-300 hover:border-gray-600'
                                        }`}
                                >
                                    {preset.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Add Effect Button */}
                    <button
                        onClick={handleAddEffect}
                        className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add {selectedPreset.name}
                    </button>

                    {/* Applied Effects */}
                    <div>
                        <h3 className="text-sm font-medium text-gray-300 mb-3">
                            Applied Effects ({activeEffects.length})
                        </h3>
                        {activeEffects.length === 0 ? (
                            <div className="bg-gray-900 rounded-lg p-4 text-center text-gray-500 text-sm">
                                No effects applied yet
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {activeEffects.map(effect => {
                                    const preset = EFFECT_CONTROLS[effect.type];
                                    return (
                                        <div
                                            key={effect.id}
                                            className={`bg-gray-900 rounded-lg p-4 border ${effect.enabled ? 'border-gray-700' : 'border-gray-800'
                                                }`}
                                        >
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleToggleEffect(effect.id)}
                                                        className={`w-6 h-6 rounded flex items-center justify-center ${effect.enabled
                                                                ? 'bg-primary-600 text-white'
                                                                : 'bg-gray-700 text-gray-500'
                                                            }`}
                                                    >
                                                        {effect.enabled && '✓'}
                                                    </button>
                                                    <span className="text-sm font-medium text-white">
                                                        {preset.name}
                                                    </span>
                                                </div>
                                                <button
                                                    onClick={() => handleRemoveEffect(effect.id)}
                                                    className="text-red-400 hover:text-red-300 transition-colors"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>

                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="text-gray-400">Intensity</span>
                                                    <span className="text-white font-medium">
                                                        {effect.intensity}{preset.unit}
                                                    </span>
                                                </div>
                                                <input
                                                    type="range"
                                                    min={preset.min}
                                                    max={preset.max}
                                                    value={effect.intensity}
                                                    onChange={(e) =>
                                                        handleIntensityChange(effect.id, Number(e.target.value))
                                                    }
                                                    disabled={!effect.enabled}
                                                    className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer disabled:opacity-50 accent-primary-500"
                                                />
                                                <div className="flex justify-between text-xs text-gray-500">
                                                    <span>{preset.min}{preset.unit}</span>
                                                    <span>{preset.max}{preset.unit}</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-700">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};
