export const MESH_VERT = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;  // x, y in world plane, z = normalized height [0..1]
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in float aFeatureId;

uniform mat4 uViewProj;
uniform float uExtrudeScale;
uniform float uHoverId;
uniform float uSelectedId;
uniform vec3 uHoverColor;

out vec3 vNormal;
out vec3 vColor;
out float vHeight;
out float vIsActive;

void main() {
  float isHover = abs(aFeatureId - uHoverId) < 0.25 ? 1.0 : 0.0;
  float isSel = abs(aFeatureId - uSelectedId) < 0.25 ? 1.0 : 0.0;
  float lift = isHover * 0.045 + isSel * 0.065;
  vec3 pos = vec3(aPosition.x, aPosition.y, aPosition.z * uExtrudeScale + lift * step(0.001, aPosition.z));
  gl_Position = uViewProj * vec4(pos, 1.0);
  vNormal = normalize(aNormal);
  vColor = mix(aColor, uHoverColor, max(isHover * 0.45, isSel * 0.6));
  vHeight = aPosition.z;
  vIsActive = max(isHover, isSel);
}
`;

export const MESH_FRAG = `#version 300 es
precision highp float;

in vec3 vNormal;
in vec3 vColor;
in float vHeight;
in float vIsActive;

uniform vec3 uLightDir;
uniform float uExtrudeScale;

out vec4 fragColor;

void main() {
  vec3 n = normalize(vNormal);
  float diff = max(dot(n, normalize(uLightDir)), 0.0);
  float hemi = 0.48 + 0.52 * max(n.z, 0.0);
  float ambient = mix(0.92, 0.42, clamp(uExtrudeScale * 2.5, 0.0, 1.0));
  float shade = ambient * hemi + (1.0 - ambient * 0.45) * diff * 0.72;
  // Slightly darken extrusion wall bases for crisp grounded depth
  float wallAo = n.z < 0.5 ? mix(0.55, 1.0, clamp(vHeight * 1.4, 0.0, 1.0)) : 1.0;
  vec3 lit = vColor * shade * wallAo + vec3(0.08, 0.14, 0.2) * vIsActive * 0.35;
  fragColor = vec4(lit, 1.0);
}
`;

export const PICK_VERT = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 3) in float aFeatureId;

uniform mat4 uViewProj;
uniform float uExtrudeScale;

out vec3 vPickRgb;

void main() {
  vec3 pos = vec3(aPosition.x, aPosition.y, aPosition.z * uExtrudeScale);
  gl_Position = uViewProj * vec4(pos, 1.0);
  float id = floor(aFeatureId + 0.5);
  float r = mod(id, 256.0) / 255.0;
  float g = mod(floor(id / 256.0), 256.0) / 255.0;
  float b = floor(id / 65536.0) / 255.0;
  vPickRgb = vec3(r, g, b);
}
`;

export const PICK_FRAG = `#version 300 es
precision highp float;
in vec3 vPickRgb;
out vec4 fragColor;
void main() {
  fragColor = vec4(vPickRgb, 1.0);
}
`;

export const LINE_VERT = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
uniform mat4 uViewProj;
uniform float uExtrudeScale;
uniform float uLift;

void main() {
  vec3 pos = vec3(aPosition.x, aPosition.y, aPosition.z * uExtrudeScale + uLift);
  gl_Position = uViewProj * vec4(pos, 1.0);
}
`;

export const LINE_FRAG = `#version 300 es
precision highp float;
uniform vec4 uColor;
out vec4 fragColor;
void main() {
  fragColor = uColor;
}
`;

export const ARC_VERT = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in float aProgress; // 0..1 along arc
layout(location = 2) in float aSeed;

uniform mat4 uViewProj;
out float vProgress;
out float vSeed;

void main() {
  gl_Position = uViewProj * vec4(aPosition, 1.0);
  vProgress = aProgress;
  vSeed = aSeed;
}
`;

export const ARC_FRAG = `#version 300 es
precision highp float;

in float vProgress;
in float vSeed;

uniform float uTime;
uniform vec3 uColor;

out vec4 fragColor;

void main() {
  float head = fract(uTime * 0.42 + vSeed);
  float tail = head - vProgress;
  if (tail < 0.0) tail += 1.0;
  float pulse = smoothstep(0.32, 0.0, tail);
  float baseAlpha = 0.52;
  float alpha = clamp(baseAlpha + pulse * 0.48, 0.0, 1.0);
  vec3 col = mix(uColor, vec3(1.0, 1.0, 1.0), pulse * 0.58);
  fragColor = vec4(col, alpha);
}
`;
