import {
    BaseRenderer,
    SourceImage,
} from '@/lib/rendering/main/baseRenderer/BaseRenderer';
import colorFragmentShader from '@/lib/rendering/main/colorRenderer/color.frag';
import { createLutTexture } from '@/lib/rendering/main/colorRenderer/lut';
import { ColorRenderParameters } from '@/lib/rendering/main/types';
import { createTexture } from '@/lib/rendering/renderingUtils';

export class ColorRenderer extends BaseRenderer {
    private imageTextureUniformLocation: WebGLUniformLocation | null;
    private temperatureUniformLocation: WebGLUniformLocation | null;
    private tintUniformLocation: WebGLUniformLocation | null;
    private lutUniformLocation: WebGLUniformLocation | null;
    private lutFactorUniformLocation: WebGLUniformLocation | null;

    constructor(canvas: OffscreenCanvas) {
        super(canvas, colorFragmentShader);
        this.imageTextureUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_imageTexture',
        );
        this.temperatureUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_temp',
        );
        this.tintUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_tint',
        );
        this.lutUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_lut',
        );
        this.lutFactorUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_lutFactor',
        );
    }

    async render(
        image: SourceImage,
        lut: ImageBitmap,
        params: ColorRenderParameters,
    ): Promise<void> {
        let lutTexture: WebGLTexture | null = null;
        let imageTexture: WebGLTexture | null = null;

        try {
            this.gl.useProgram(this.program);
            this.gl.uniform1i(this.imageTextureUniformLocation, 0);
            this.gl.uniform1i(this.lutUniformLocation, 1);

            lutTexture = createLutTexture(this.gl, lut);
            this.gl.activeTexture(this.gl.TEXTURE1);
            this.gl.bindTexture(this.gl.TEXTURE_3D, lutTexture);

            imageTexture = createTexture(this.gl, image);
            this.gl.activeTexture(this.gl.TEXTURE0);
            this.gl.bindTexture(this.gl.TEXTURE_2D, imageTexture);

            this.gl.uniform1f(
                this.temperatureUniformLocation,
                params.temperature ?? 0,
            );
            this.gl.uniform1f(this.tintUniformLocation, params.tint ?? 0);
            this.gl.uniform1f(
                this.lutFactorUniformLocation,
                params.lutFactor ?? 0,
            );

            this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);
        } finally {
            imageTexture && this.gl.deleteTexture(imageTexture);
            lutTexture && this.gl.deleteTexture(lutTexture);
        }
    }
}
