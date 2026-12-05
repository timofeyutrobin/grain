import {
    BaseRenderer,
    SourceImage,
} from '@/lib/rendering/main/baseRenderer/BaseRenderer';
import { createTexture } from '@/lib/rendering/renderingUtils';
import grayscaleFragmentShader from './grayscale.frag';

export class GrayscaleRenderer extends BaseRenderer {
    private imageTextureUniformLocation: WebGLUniformLocation | null;

    constructor(canvas: OffscreenCanvas) {
        super(canvas, grayscaleFragmentShader);
        this.imageTextureUniformLocation = this.gl.getUniformLocation(
            this.program,
            'u_imageTexture',
        );
    }

    async render(image: SourceImage): Promise<void> {
        let imageTexture: WebGLTexture | null = null;

        try {
            this.gl.useProgram(this.program);
            this.gl.uniform1i(this.imageTextureUniformLocation, 0);

            imageTexture = createTexture(this.gl, image);
            this.gl.activeTexture(this.gl.TEXTURE0);
            this.gl.bindTexture(this.gl.TEXTURE_2D, imageTexture);

            this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);
        } finally {
            imageTexture && this.gl.deleteTexture(imageTexture);
        }
    }
}
