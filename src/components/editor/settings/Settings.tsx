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
import { useTranslation } from '@/lib/i18n';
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
    const { t } = useTranslation();

    return (
        <>
            <SettingsGroup legend={t('settings.color')}>
                <Segments name={t('settings.color')}>
                    <Segments.Segment
                        onClick={() =>
                            updateRenderSettings({ mode: 'grayscale' })
                        }
                        isSelected={renderSettings.mode === 'grayscale'}
                    >
                        {t('settings.blackAndWhite')}
                    </Segments.Segment>
                    <Segments.Segment
                        onClick={() => updateRenderSettings({ mode: 'color' })}
                        isSelected={renderSettings.mode === 'color'}
                    >
                        {t('settings.colorMode')}
                    </Segments.Segment>
                </Segments>
            </SettingsGroup>
            <SettingsGroup
                legend={t('settings.mixWithOriginal')}
                hint={
                    <>
                        <i className="font-semibold">{t('settings.note')}</i>{' '}
                        {t('settings.lutMixHint')}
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
                    <SettingsGroup legend={t('settings.whiteBalance')}>
                        <Range
                            id="temperature"
                            label={t('settings.temperature')}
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
                            label={t('settings.tint')}
                            max={Tint.max}
                            min={Tint.min}
                            step={Tint.step}
                            value={renderSettings.tint}
                            onChange={(tint) => updateRenderSettings({ tint })}
                        />
                    </SettingsGroup>
                    <SettingsGroup legend={t('settings.lut')}>
                        <label
                            className="text-sm font-semibold"
                            htmlFor="lut-selector"
                        >
                            {t('settings.choose')}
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
                            {t('settings.lutCredit')}{' '}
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
                        legend={t('settings.dyeColor')}
                        hint={
                            <>
                                <p>{t('settings.dyeHintChoose')}</p>
                                <p>{t('settings.dyeHintUse')}</p>
                            </>
                        }
                    >
                        <ColorPicker
                            title={t('settings.redChannel')}
                            value={renderSettings.redDyeColor}
                            onChange={(redDyeColor) =>
                                updateRenderSettings({ redDyeColor })
                            }
                            defaultColor={DEFAULT_COLORS.red}
                        />
                        <ColorPicker
                            title={t('settings.greenChannel')}
                            value={renderSettings.greenDyeColor}
                            onChange={(greenDyeColor) =>
                                updateRenderSettings({ greenDyeColor })
                            }
                            defaultColor={DEFAULT_COLORS.green}
                        />

                        <ColorPicker
                            title={t('settings.blueChannel')}
                            value={renderSettings.blueDyeColor}
                            onChange={(blueDyeColor) =>
                                updateRenderSettings({ blueDyeColor })
                            }
                            defaultColor={DEFAULT_COLORS.blue}
                        />
                        <Range
                            className="mt-4"
                            id="saturation"
                            label={t('settings.saturation')}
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
            <SettingsGroup legend={t('settings.contrast')}>
                <Range
                    max={Contrast.max}
                    min={Contrast.min}
                    step={Contrast.step}
                    value={renderSettings.contrast}
                    onChange={(contrast) => updateRenderSettings({ contrast })}
                />
            </SettingsGroup>
            <SettingsGroup legend={t('settings.sensitivity')}>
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
            <SettingsGroup legend={t('settings.grainSize')}>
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
            <SettingsGroup legend={t('settings.grainDensity')}>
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
            <SettingsGroup legend={t('settings.sharpness')}>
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
            <SettingsGroup legend={t('settings.fileFormat')}>
                <Segments name={t('settings.fileFormat')}>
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
