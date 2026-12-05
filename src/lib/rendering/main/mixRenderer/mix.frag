#version 300 es

precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler3D;

in vec2 vUV;
out vec4 outColor;

uniform sampler2D u_originalTexture;
uniform sampler2D u_grainTexture;
uniform float u_factor;

uniform vec2 u_textureOverlapScale;
uniform vec2 u_textureOverlapOffset;

void main() {
    vec4 originalColor = texture(u_originalTexture, (vUV + u_textureOverlapOffset) * u_textureOverlapScale);
    vec4 grainColor = texture(u_grainTexture, (vUV + u_textureOverlapOffset) * u_textureOverlapScale);
    outColor = mix(originalColor, grainColor, u_factor);
}
