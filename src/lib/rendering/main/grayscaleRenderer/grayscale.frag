#version 300 es

precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler3D;

in vec2 vUV;
out vec4 outColor;

uniform sampler2D u_imageTexture;

float grayScale(vec3 color) {
    return dot(color.rgb, vec3(0.2126f, 0.7152f, 0.0722f));
}

void main() {
    outColor = vec4(vec3(grayScale(texture(u_imageTexture, vUV).rgb)), 1.0f);
}
