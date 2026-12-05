import {
    BaseRenderer,
    SourceImage,
} from '@/lib/rendering/main/baseRenderer/BaseRenderer';
import { Tile } from '@/lib/rendering/main/types';
import { createTexture } from '@/lib/rendering/renderingUtils';
import mixFragmentShader from './mix.frag';

export class MixRenderer extends BaseRenderer {
    private originalLayerTextureUniformLocation: WebGLUniformLocation | null;
    private grainLayerTextureUniformLocation: WebGLUniformLocation | null;
    private factorUniformLocation: WebGLUniformLocation | null;
    private textureOverlapScaleUniformLocation: WebGLUniformLocation | null;
    private textureOverlapOffsetUniformLocation: WebGLUniformLocation | null;

    constructor(canvas: OffscreenCanvas) {
        super(canvas, mixFragmentShader);
        this.originalLayerTextureUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_originalTexture',
        );
        this.grainLayerTextureUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_grainTexture',
        );
        this.factorUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_factor',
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
        originalLayer: SourceImage,
        grainLayer: OffscreenCanvas | ImageBitmap,
        factor: number,
        tile: Tile,
    ): Promise<void> {
        if (factor < 0 || factor > 1) {
            throw new RangeError('Factor must be between 0 and 1');
        }
        let originalTexture: WebGLTexture | null = null;
        let grainTexture: WebGLTexture | null = null;

        try {
            this.gl.useProgram(this.program);
            this.gl.uniform1i(this.originalLayerTextureUniformLocation, 0);
            this.gl.uniform1i(this.grainLayerTextureUniformLocation, 1);

            originalTexture = createTexture(this.gl, originalLayer);
            grainTexture = createTexture(this.gl, grainLayer);

            this.gl.activeTexture(this.gl.TEXTURE0);
            this.gl.bindTexture(this.gl.TEXTURE_2D, originalTexture);

            this.gl.activeTexture(this.gl.TEXTURE1);
            this.gl.bindTexture(this.gl.TEXTURE_2D, grainTexture);

            this.gl.uniform1f(this.factorUniformLocation, factor);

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

            this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);
        } finally {
            originalTexture && this.gl.deleteTexture(originalTexture);
            grainTexture && this.gl.deleteTexture(grainTexture);
        }
    }
}
