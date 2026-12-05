import { SourceImage } from '@/lib/rendering/main/baseRenderer/BaseRenderer';
import { ColorRenderer } from '@/lib/rendering/main/colorRenderer/ColorRenderer';
import { GrainRenderer } from '@/lib/rendering/main/grainRenderer/GrainRenderer';
import { GrayscaleRenderer } from '@/lib/rendering/main/grayscaleRenderer/GrayscaleRenderer';
import { MixRenderer } from '@/lib/rendering/main/mixRenderer/MixRenderer';
import {
    OutputFormat,
    RenderParameters,
    Seed,
    Tile,
} from '@/lib/rendering/main/types';
import { createFullScreenQuad } from '@/lib/rendering/renderingUtils';

const MAX_TILE_WIDTH = 2048;
const MAX_TILE_HEIGHT = 2048;
const TEXTURE_OVERLAP = 30;

export class RenderPipeline {
    private tiles: Tile[] = [];

    private tileCanvas = new OffscreenCanvas(0, 0);

    private gl: WebGL2RenderingContext;
    private resultCtx: OffscreenCanvasRenderingContext2D;

    private colorRenderer: ColorRenderer;
    private grainRenderer: GrainRenderer;
    private grayscaleRenderer: GrayscaleRenderer;
    private mixRenderer: MixRenderer;

    constructor(private readonly resultCanvas = new OffscreenCanvas(0, 0)) {
        const gl = this.tileCanvas.getContext('webgl2');
        if (!gl) {
            throw new Error('WebGL2 is not available');
        }
        const resultCtx = resultCanvas.getContext('2d');
        if (!resultCtx) {
            throw new Error('2d context is not available');
        }
        this.gl = gl;
        this.resultCtx = resultCtx;
        this.resultCtx.imageSmoothingEnabled = true;
        this.resultCtx.imageSmoothingQuality = 'high';
        createFullScreenQuad(gl);

        gl.depthMask(false);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
        gl.clearColor(0, 0, 0, 1);

        this.colorRenderer = new ColorRenderer(this.tileCanvas);
        this.grainRenderer = new GrainRenderer(this.tileCanvas);
        this.grayscaleRenderer = new GrayscaleRenderer(this.tileCanvas);
        this.mixRenderer = new MixRenderer(this.tileCanvas);
    }

    async render(
        image: SourceImage,
        lut: ImageBitmap,
        params: RenderParameters,
    ): Promise<void> {
        this.tiles = [];
        this.prepareTiles(image);
        this.setResultCanvasSize(image.width, image.height);

        const seed = GrainRenderer.getSeed(params.grain);

        return this.renderTiles(image, lut, params, seed);
    }

    async getImageBlob(outputFormat: OutputFormat): Promise<Blob> {
        return this.resultCanvas.convertToBlob({
            type: outputFormat,
            quality: outputFormat === 'image/jpeg' ? 0.95 : undefined,
        });
    }

    getImageBitmap(): ImageBitmap {
        return this.resultCanvas.transferToImageBitmap();
    }

    private async renderTiles(
        image: SourceImage,
        lut: ImageBitmap,
        params: RenderParameters,
        seed: Seed,
    ): Promise<void> {
        for (const tile of this.tiles) {
            this.gl.clear(this.gl.COLOR_BUFFER_BIT);
            this.setTileCanvasSize(tile.widthOverlapped, tile.heightOverlapped);
            this.gl.viewport(0, 0, tile.widthOverlapped, tile.heightOverlapped);

            const tileImage = await createImageBitmap(
                image,
                tile.offsetX - tile.overlapLeft,
                tile.offsetY - tile.overlapTop,
                tile.widthOverlapped,
                tile.heightOverlapped,
                {
                    resizeWidth: tile.widthOverlapped,
                    resizeHeight: tile.heightOverlapped,
                    resizeQuality: 'high',
                },
            );

            let originalLayer;
            let grainLayer;
            try {
                if (params.mode === 'color') {
                    await this.colorRenderer.render(
                        tileImage,
                        lut,
                        params.color,
                    );
                    originalLayer = this.tileCanvas.transferToImageBitmap();
                    await this.grainRenderer.render(
                        originalLayer,
                        params.grain,
                        seed,
                        tile,
                    );
                    grainLayer = this.tileCanvas.transferToImageBitmap();
                } else {
                    await this.grayscaleRenderer.render(tileImage);
                    originalLayer = this.tileCanvas.transferToImageBitmap();
                    await this.grainRenderer.render(
                        tileImage,
                        params.grain,
                        seed,
                        tile,
                    );
                    grainLayer = this.tileCanvas.transferToImageBitmap();
                }
                this.setTileCanvasSize(tile.width, tile.height);
                this.gl.viewport(0, 0, tile.width, tile.height);
                await this.mixRenderer.render(
                    originalLayer,
                    grainLayer,
                    params.grain.factor,
                    tile,
                );
            } finally {
                originalLayer?.close();
                grainLayer?.close();
                tileImage.close();
            }

            this.resultCtx.drawImage(
                this.tileCanvas,
                tile.offsetX,
                tile.offsetY,
                tile.width,
                tile.height,
            );
        }
    }

    private setResultCanvasSize(width: number, height: number): void {
        if (this.resultCanvas.width !== width) {
            this.resultCanvas.width = width;
        }
        if (this.resultCanvas.height !== height) {
            this.resultCanvas.height = height;
        }
    }

    private setTileCanvasSize(width: number, height: number): void {
        if (this.tileCanvas.width !== width) {
            this.tileCanvas.width = width;
        }
        if (this.tileCanvas.height !== height) {
            this.tileCanvas.height = height;
        }
    }

    private prepareTiles(image: OffscreenCanvas | ImageBitmap): void {
        const imageWidth = image.width;
        const imageHeight = image.height;
        const tilesCountX = Math.ceil(imageWidth / MAX_TILE_WIDTH);
        const tilesCountY = Math.ceil(imageHeight / MAX_TILE_HEIGHT);
        for (let i = 0; i < tilesCountX; i++) {
            for (let j = 0; j < tilesCountY; j++) {
                const tileLeft = Math.floor(imageWidth * (i / tilesCountX));
                const tileRight = Math.floor(
                    imageWidth * ((i + 1) / tilesCountX),
                );
                const tileTop = Math.floor(imageHeight * (j / tilesCountY));
                const tileBottom = Math.floor(
                    imageHeight * ((j + 1) / tilesCountY),
                );
                const tileWidth = tileRight - tileLeft;
                const tileHeight = tileBottom - tileTop;
                const overlapRight =
                    tileRight + TEXTURE_OVERLAP > image.width
                        ? 0
                        : TEXTURE_OVERLAP;
                const overlapLeft =
                    tileLeft - TEXTURE_OVERLAP < 0 ? 0 : TEXTURE_OVERLAP;
                const overlapBottom =
                    tileBottom + TEXTURE_OVERLAP > image.height
                        ? 0
                        : TEXTURE_OVERLAP;
                const overlapTop =
                    tileTop - TEXTURE_OVERLAP < 0 ? 0 : TEXTURE_OVERLAP;

                const widthOverlapped = Math.min(
                    tileWidth + overlapLeft + overlapRight,
                    image.width,
                );
                const heightOverlapped = Math.min(
                    tileHeight + overlapTop + overlapBottom,
                    image.height,
                );

                this.tiles.push({
                    offsetX: tileLeft,
                    offsetY: tileTop,
                    width: tileWidth,
                    height: tileHeight,
                    overlapTop,
                    overlapBottom,
                    overlapLeft,
                    overlapRight,
                    widthOverlapped,
                    heightOverlapped,
                });
            }
        }
    }
}
