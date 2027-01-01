export const vertex = /* glsl */ `
  attribute float part;
  attribute vec4 place;   // x, z, height, turn
  attribute vec4 grow;    // lean x, lean z, tint, phase
  uniform float uTime;
  uniform vec4 uLoad;     // x, z, amount, radius
  uniform vec4 uRipple[3];// x, z, age, strength
  varying vec3 vCol;
  varying float vFog;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }

  void main() {
    float h = position.y;
    float c = cos(place.w), s = sin(place.w);
    vec3 p = vec3(position.x*c - position.z*s, 0., position.x*s + position.z*c);
    vec3 n = vec3(normal.x*c - normal.z*s, normal.y, normal.x*s + normal.z*c);
    vec2 root = place.xy;
    float tall = place.z;

    // Wind: long gusts rolling over the paddock, plus each plant's own small tremble.
    float gust = noise(root*.42 + vec2(-uTime*.62, uTime*.16));
    float sway = (gust*.8 - .22) * .24 + sin(uTime*1.7 + grow.w*6.28 + root.x*.8) * .016;
    vec2 bend = vec2(sway, sway*.24) + grow.xy;

    // Something heavy lands: a ring runs outwards.
    float dip = 0.;
    for (int i = 0; i < 3; i++) {
      vec2 d = root - uRipple[i].xy; float r = length(d) + .001, age = uRipple[i].z;
      float ring = exp(-pow((r - age*4.6) * 1.5, 2.)) * uRipple[i].w * exp(-age*.85);
      bend += d/r * ring * .42; dip += ring * .22;
    }
    // The pointer has weight: plants lean away and the canopy sinks under it.
    vec2 away = root - uLoad.xy; float r = length(away) + .001;
    float press = uLoad.z * exp(-r*r/(uLoad.w*uLoad.w));
    bend += away/r * press * smoothstep(0., .22, r) * .62;
    dip += press * .5;

    float k = h*h;
    float len = length(bend);
    p.xz += bend * k * tall;
    p.y = h * tall * (1. - dip*(.35 + .65*h)) - len*len*k*tall*.42;
    p.xz += root;

    vec4 view = viewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * view;

    // Dry, low light from behind and to the right.
    vec3 sun = normalize(vec3(.62, .42, -.66));
    float face = max(dot(n, sun), 0.), through = max(dot(-n, sun), 0.);
    vec3 stem = mix(vec3(.42,.33,.15), vec3(.80,.66,.36), h);
    vec3 col = stem;
    if (part > .5) col = vec3(.80,.68,.42);
    if (part > 1.5) col = mix(vec3(.70,.49,.21), vec3(.86,.66,.33), grow.z);
    if (part > 2.5) col = vec3(.97,.87,.62);
    float light = .50 + .52*face + .34*through;
    light *= mix(.30, 1., smoothstep(.12, .92, h));         // dark down among the stems
    light *= 1. - press*.30*(1.-h*.3);
    light *= .90 + .20*gust;                                 // gusts show as light moving over the crop
    col *= light * mix(vec3(.94,.96,1.), vec3(1.10,1.02,.86), face + through*.5);
    col += part > 2.5 ? vec3(.10,.08,.03) : vec3(0.);
    float far = -view.z;
    vFog = smoothstep(2.2, 10.5, far) * .74;
    vCol = col;
  }
`;

export const fragment = /* glsl */ `
  varying vec3 vCol;
  varying float vFog;
  void main() {
    vec3 haze = vec3(.905, .845, .690);
    gl_FragColor = vec4(mix(vCol, haze, vFog), 1.);
  }
`;
