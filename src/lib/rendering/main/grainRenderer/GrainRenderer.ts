import { Color } from '@/lib/common';
import { BaseRenderer } from '@/lib/rendering/main/baseRenderer/BaseRenderer';
import grainFragmentShader from '@/lib/rendering/main/grainRenderer/grain.frag';
import {
    GrainRenderParameters,
    Layer,
    Seed,
    Tile,
} from '@/lib/rendering/main/types';
import { createTexture } from '@/lib/rendering/renderingUtils';

enum Channel {
    grayscale = -1,
    r,
    g,
    b,
}

const defaultGrayscaleValue: Color = { r: 220, g: 220, b: 220 };

export class GrainRendererError extends Error {}

export class GrainRendererGPUSyncError extends GrainRendererError {
    constructor(message?: string) {
        super(message);
        this.name = 'GrainRendererGPUSyncError';
    }
}

export class GrainRenderer extends BaseRenderer {
    private imageTextureUniformLocation: WebGLUniformLocation | null;
    private resolutionUniformLocation: WebGLUniformLocation | null;
    private contrastUniformLocation: WebGLUniformLocation | null;
    private sensitivityUniformLocation: WebGLUniformLocation | null;
    private grainSizeUniformLocation: WebGLUniformLocation | null;
    private alphaUniformLocation: WebGLUniformLocation | null;
    private seedUniformLocation: WebGLUniformLocation | null;
    private colorUniformLocation: WebGLUniformLocation | null;
    private channelUniformLocation: WebGLUniformLocation | null;
    private blurRadiusUniformLocation: WebGLUniformLocation | null;
    private saturationUniformLocation: WebGLUniformLocation | null;
    private currentTileOffsetUniformLocation: WebGLUniformLocation | null;
    private textureOverlapScaleUniformLocation: WebGLUniformLocation | null;
    private textureOverlapOffsetUniformLocation: WebGLUniformLocation | null;

    static getSeed(params: GrainRenderParameters): Seed {
        const seed = [];
        for (const layer of params.layers) {
            const iterations = [];
            for (let i = 0; i < layer.spawnRate; i++) {
                iterations.push(Math.floor(Math.random() * 1000));
            }
            seed.push(iterations);
        }
        return seed;
    }

    constructor(canvas: OffscreenCanvas) {
        super(canvas, grainFragmentShader);

        this.resolutionUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_resolution',
        );
        this.contrastUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_contrast',
        );
        this.sensitivityUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_sensitivity',
        );
        this.grainSizeUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_grainSize',
        );
        this.alphaUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_alpha',
        );
        this.seedUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_seed',
        );
        this.colorUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_color',
        );
        this.channelUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_channel',
        );
        this.blurRadiusUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_blurRadius',
        );
        this.saturationUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_saturation',
        );

        this.imageTextureUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_imageTexture',
        );
        this.currentTileOffsetUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_currentTileOffset',
        );
        this.textureOverlapScaleUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_textureOverlapScale',
        );
        this.textureOverlapOffsetUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_textureOverlapOffset',
        );
    }

    async render(
        image: OffscreenCanvas | ImageBitmap,
        params: GrainRenderParameters,
        seed: Seed,
        tile: Tile,
    ): Promise<void> {
        let imageTexture: WebGLTexture | null = null;

        try {
            this.gl.useProgram(this.program);
            this.gl.uniform1i(this.imageTextureUniformLocation, 0);

            imageTexture = createTexture(this.gl, image);
            this.gl.activeTexture(this.gl.TEXTURE0);
            this.gl.bindTexture(this.gl.TEXTURE_2D, imageTexture);

            this.gl.clear(this.gl.COLOR_BUFFER_BIT);

            this.gl.uniform2f(
                this.resolutionUniformLocation,
                this.canvas.width,
                this.canvas.height,
            );

            this.gl.uniform2f(
                this.currentTileOffsetUniformLocation,
                tile.offsetX / tile.width,
                tile.offsetY / tile.height,
            );
            this.gl.uniform2f(
                this.textureOverlapScaleUniformLocation,
                tile.width / tile.widthOverlapped,
                tile.height / tile.heightOverlapped,
            );
            this.gl.uniform2f(
                this.textureOverlapOffsetUniformLocation,
                tile.overlapLeft / tile.width,
                tile.overlapTop / tile.height,
            );

            this.gl.uniform1f(
                this.saturationUniformLocation,
                params.colorParameters?.saturation ?? 0,
            );

            if (params.colorParameters) {
                await this.renderLayers(
                    params.layers,
                    Channel.r,
                    params.colorParameters.dye.r,
                    seed,
                );
                await this.renderLayers(
                    params.layers,
                    Channel.g,
                    params.colorParameters.dye.g,
                    seed,
                );
                await this.renderLayers(
                    params.layers,
                    Channel.b,
                    params.colorParameters.dye.b,
                    seed,
                );
            } else {
                await this.renderLayers(
                    params.layers,
                    Channel.grayscale,
                    defaultGrayscaleValue,
                    seed,
                );
            }
        } finally {
            imageTexture && this.gl.deleteTexture(imageTexture);
        }
    }

    private async renderLayers(
        layers: Layer[],
        channel: Channel,
        color: Color,
        seed: Seed,
    ): Promise<void> {
        for (let i = 0; i < layers.length; i++) {
            const {
                contrast,
                invertedSensitivity,
                grainSize,
                spawnRate,
                alpha,
                blurRadius,
            } = layers[i];
            this.gl.uniform1f(this.contrastUniformLocation, contrast);
            this.gl.uniform1f(
                this.sensitivityUniformLocation,
                invertedSensitivity,
            );
            this.gl.uniform1f(this.grainSizeUniformLocation, grainSize);
            this.gl.uniform1f(
                this.alphaUniformLocation,
                (1 / spawnRate) * alpha,
            );
            this.gl.uniform3f(
                this.colorUniformLocation,
                color.r / 255,
                color.g / 255,
                color.b / 255,
            );
            this.gl.uniform1i(this.channelUniformLocation, channel);
            this.gl.uniform1f(this.blurRadiusUniformLocation, blurRadius);

            for (let j = 0; j < spawnRate; j++) {
                this.gl.uniform1ui(this.seedUniformLocation, seed[i][j]);
                this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);
            }
            await this.waitForGpu();
        }
    }

    private async waitForGpu(): Promise<void> {
        const sync = this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) {
            throw new GrainRendererGPUSyncError(
                'Failed to create GPU synchronization fence',
            );
        }

        this.gl.flush();

        await new Promise<void>((resolve, reject) => {
            const poll = () => {
                const status = this.gl.clientWaitSync(sync, 0, 0);
                if (
                    status === this.gl.ALREADY_SIGNALED ||
                    status === this.gl.CONDITION_SATISFIED
                ) {
                    this.gl.deleteSync(sync);
                    resolve();
                    return;
                }

                if (status === this.gl.WAIT_FAILED) {
                    this.gl.deleteSync(sync);
                    reject(new GrainRendererGPUSyncError());
                    return;
                }

                setTimeout(poll, 16);
            };

            poll();
        });
    }
}
