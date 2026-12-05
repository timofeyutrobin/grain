import { Color, RenderMode } from '@/lib/common';

export type OutputFormat = 'image/png' | 'image/jpeg';

export interface Layer {
    id: number;
    contrast: number;
    invertedSensitivity: number;
    grainSize: number;
    spawnRate: number;
    alpha: number;
    blurRadius: number;
}

export interface GrainRenderParameters {
    factor: number;
    layers: Layer[];
    colorParameters?: {
        dye: {
            r: Color;
            g: Color;
            b: Color;
        };
        saturation: number;
    } | null;
}

export interface ColorRenderParameters {
    temperature?: number;
    tint?: number;
    lutUrl: string;
    lutFactor?: number;
}

export interface RenderParameters {
    mode: RenderMode;
    grain: GrainRenderParameters;
    color: ColorRenderParameters;
    outputFormat: OutputFormat;
}

export interface Tile {
    width: number;
    height: number;
    offsetX: number;
    offsetY: number;
    overlapTop: number;
    overlapBottom: number;
    overlapLeft: number;
    overlapRight: number;
    widthOverlapped: number;
    heightOverlapped: number;
}

export type Seed = number[][];
