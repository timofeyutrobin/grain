import baseVertexShader from '@/lib/rendering/main/baseRenderer/base.vert';
import { createProgram, createShader } from '@/lib/rendering/renderingUtils';

export type SourceImage = OffscreenCanvas | ImageBitmap;

export abstract class BaseRenderer {
    protected program: WebGLProgram;
    protected gl: WebGL2RenderingContext;

    constructor(
        protected canvas: OffscreenCanvas,
        fragmentShaderSrc: string,
    ) {
        const gl = canvas.getContext('webgl2');
        if (!gl) {
            throw new Error('WebGL2 is not available');
        }
        this.gl = gl;

        const vertexShader = createShader(
            gl,
            this.gl.VERTEX_SHADER,
            baseVertexShader,
        );
        const fragmentShader = createShader(
            gl,
            this.gl.FRAGMENT_SHADER,
            fragmentShaderSrc,
        );
        const program = createProgram(gl, vertexShader, fragmentShader);
        this.program = program;

        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);
    }

    abstract render(image: SourceImage, ...args: unknown[]): Promise<void>;
}
