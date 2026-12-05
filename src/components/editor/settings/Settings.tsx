import { ColorPicker } from '@/components/editor/settings/ColorPicker';
import { Segments } from '@/components/editor/settings/Segments';
import { SettingsGroup } from '@/components/editor/settings/SettingsGroup';
import {
    Contrast,
    DEFAULT_COLORS,
    GrainCount,
    GrainFactor,
    GrainSize,
    LutFactor,
    Saturation,
    Sensitivity,
    SettingsData,
    Sharpness,
    Temperature,
    Tint,
} from '@/components/editor/settings/useSettings';
import { Range } from '@/components/range/Range';
import { lutNameToUrl } from '@/lib/lutService';
import React from 'react';

interface SettingsProps {
    settings: SettingsData;
}

export const Settings: React.FC<SettingsProps> = ({
    settings: {
        renderSettings,
        exportParameters,
        updateRenderSettings,
        updateExportParameters,
    },
}) => {
    return (
        <>
            <SettingsGroup legend="Цвет">
                <Segments name="Цвет">
                    <Segments.Segment
                        onClick={() =>
                            updateRenderSettings({ mode: 'grayscale' })
                        }
                        isSelected={renderSettings.mode === 'grayscale'}
                    >
                        Ч/Б
                    </Segments.Segment>
                    <Segments.Segment
                        onClick={() => updateRenderSettings({ mode: 'color' })}
                        isSelected={renderSettings.mode === 'color'}
                    >
                        Цвет
                    </Segments.Segment>
                </Segments>
            </SettingsGroup>
            <SettingsGroup
                legend="Смешать с оригиналом"
                hint={
                    <>
                        <i className="font-semibold">Примечание:</i> выбранный
                        LUT будет применен к изображению независимо от
                        зернистости.
                    </>
                }
            >
                <Range
                    max={GrainFactor.max}
                    min={GrainFactor.min}
                    step={GrainFactor.step}
                    value={renderSettings.grainFactor}
                    onChange={(intensity) =>
                        updateRenderSettings({ grainFactor: intensity })
                    }
                />
            </SettingsGroup>
            {renderSettings.mode === 'color' && (
                <>
                    <SettingsGroup legend="Баланс белого">
                        <Range
                            id="temperature"
                            label="Temperature"
                            max={Temperature.max}
                            min={Temperature.min}
                            step={Temperature.step}
                            value={renderSettings.temperature}
                            onChange={(temperature) =>
                                updateRenderSettings({ temperature })
                            }
                        />
                        <Range
                            className="mt-4"
                            id="tint"
                            label="Tint"
                            max={Tint.max}
                            min={Tint.min}
                            step={Tint.step}
                            value={renderSettings.tint}
                            onChange={(tint) => updateRenderSettings({ tint })}
                        />
                    </SettingsGroup>
                    <SettingsGroup legend="LUT">
                        <label
                            className="text-sm font-semibold"
                            htmlFor="lut-selector"
                        >
                            Выбрать:
                        </label>
                        <select
                            id="lut-selector"
                            name="lut"
                            className="mt-3 ml-2 text-sm"
                            onChange={(e) =>
                                updateRenderSettings({ lutUrl: e.target.value })
                            }
                            value={renderSettings.lutUrl}
                        >
                            {Object.entries(lutNameToUrl).map(([name, url]) => (
                                <option key={name} value={url}>
                                    {name}
                                </option>
                            ))}
                        </select>
                        <Range
                            id="lut-factor"
                            label="%"
                            className="mt-2"
                            min={LutFactor.min}
                            max={LutFactor.max}
                            step={LutFactor.step}
                            value={renderSettings.lutFactor}
                            onChange={(lutFactor) =>
                                updateRenderSettings({ lutFactor })
                            }
                        />
                        <p className="mt-8 text-xs text-zinc-400">
                            LUT credit:{' '}
                            <a
                                href="https://gmic.eu/color_presets/negative_color_sample_6.html"
                                target="_blank"
                                rel="noreferrer"
                                className="underline hover:text-zinc-200"
                            >
                                Films: Negative [Color] by Pat David
                            </a>
                        </p>
                    </SettingsGroup>
                    <SettingsGroup
                        legend="Цвет красителя"
                        hint={
                            <>
                                <p>
                                    {
                                        'Выберите цвет красителя для каждого канала.'
                                    }
                                </p>
                                <p>
                                    {
                                        'Выбранные цвета будут использоваться для окраски зерна.'
                                    }
                                </p>
                            </>
                        }
                    >
                        <ColorPicker
                            title="Красный канал"
                            value={renderSettings.redDyeColor}
                            onChange={(redDyeColor) =>
                                updateRenderSettings({ redDyeColor })
                            }
                            defaultColor={DEFAULT_COLORS.red}
                        />
                        <ColorPicker
                            title="Зеленый канал"
                            value={renderSettings.greenDyeColor}
                            onChange={(greenDyeColor) =>
                                updateRenderSettings({ greenDyeColor })
                            }
                            defaultColor={DEFAULT_COLORS.green}
                        />

                        <ColorPicker
                            title="Синий канал"
                            value={renderSettings.blueDyeColor}
                            onChange={(blueDyeColor) =>
                                updateRenderSettings({ blueDyeColor })
                            }
                            defaultColor={DEFAULT_COLORS.blue}
                        />
                        <Range
                            className="mt-4"
                            id="saturation"
                            label="Насыщенность"
                            min={Saturation.min}
                            max={Saturation.max}
                            step={Saturation.step}
                            value={renderSettings.saturation}
                            onChange={(saturation) => {
                                updateRenderSettings({ saturation });
                            }}
                        />
                    </SettingsGroup>
                </>
            )}
            <SettingsGroup legend="Контраст">
                <Range
                    max={Contrast.max}
                    min={Contrast.min}
                    step={Contrast.step}
                    value={renderSettings.contrast}
                    onChange={(contrast) => updateRenderSettings({ contrast })}
                />
            </SettingsGroup>
            <SettingsGroup legend="Светочувствительность">
                <Range
                    max={Sensitivity.max}
                    min={Sensitivity.min}
                    step={Sensitivity.step}
                    value={renderSettings.sensitivity}
                    onChange={(sensitivity) =>
                        updateRenderSettings({ sensitivity })
                    }
                />
            </SettingsGroup>
            <SettingsGroup legend="Размер зерна">
                <Range
                    max={GrainSize.max}
                    min={GrainSize.min}
                    step={GrainSize.step}
                    value={renderSettings.grainSize}
                    onChange={(grainSize) =>
                        updateRenderSettings({ grainSize })
                    }
                />
            </SettingsGroup>
            <SettingsGroup legend="Плотность зерна">
                <Range
                    max={GrainCount.max}
                    min={GrainCount.min}
                    step={GrainCount.step}
                    value={renderSettings.grainCount}
                    onChange={(grainCount) =>
                        updateRenderSettings({ grainCount })
                    }
                />
            </SettingsGroup>
            <SettingsGroup legend="Резкость">
                <Range
                    max={Sharpness.max}
                    min={Sharpness.min}
                    step={Sharpness.step}
                    value={renderSettings.sharpness}
                    onChange={(sharpness) =>
                        updateRenderSettings({ sharpness })
                    }
                />
            </SettingsGroup>
            <SettingsGroup legend="Формат файла">
                <Segments name="Формат файла">
                    <Segments.Segment
                        onClick={() =>
                            updateExportParameters({
                                outputFormat: 'image/png',
                            })
                        }
                        isSelected={
                            exportParameters.outputFormat === 'image/png'
                        }
                    >
                        PNG
                    </Segments.Segment>
                    <Segments.Segment
                        onClick={() =>
                            updateExportParameters({
                                outputFormat: 'image/jpeg',
                            })
                        }
                        isSelected={
                            exportParameters.outputFormat === 'image/jpeg'
                        }
                    >
                        JPEG
                    </Segments.Segment>
                </Segments>
            </SettingsGroup>
        </>
    );
};
