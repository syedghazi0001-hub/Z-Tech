import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

/**
 * Real-time GPU WebGL Liquid Water Ripple Simulation (zero external dependencies).
 * Uses a ping-pong heightmap wave-equation shader to physically bend, refract,
 * and ripple the ACTUAL hero background photograph like real crystal-clear water.
 */
const SIM_RES = 256;

const QUAD_VERT = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

// Adds a smooth Gaussian water drop disturbance into the heightmap
const DROP_FRAG = `
  precision highp float;
  uniform sampler2D u_tex;
  uniform vec2 u_center;
  uniform float u_radius;
  uniform float u_strength;
  varying vec2 v_uv;
  void main() {
    vec4 info = texture2D(u_tex, v_uv);
    float drop = max(0.0, 1.0 - length(u_center - v_uv) / u_radius);
    drop = 0.5 - cos(drop * 3.14159265) * 0.5;
    info.r += drop * u_strength;
    gl_FragColor = info;
  }
`;

// 2D wave-equation update step (height in R, velocity in G)
const UPDATE_FRAG = `
  precision highp float;
  uniform sampler2D u_tex;
  uniform vec2 u_delta;
  varying vec2 v_uv;
  void main() {
    vec4 info = texture2D(u_tex, v_uv);
    vec2 dx = vec2(u_delta.x, 0.0);
    vec2 dy = vec2(0.0, u_delta.y);
    float avg = (
      texture2D(u_tex, v_uv - dx).r +
      texture2D(u_tex, v_uv + dx).r +
      texture2D(u_tex, v_uv - dy).r +
      texture2D(u_tex, v_uv + dy).r
    ) * 0.25;
    info.g += (avg - info.r) * 1.9;
    info.g *= 0.985;
    info.r += info.g;
    info.r *= 0.992;
    gl_FragColor = vec4(clamp(info.r, -1.0, 1.0), clamp(info.g, -1.0, 1.0), 0.0, 1.0);
  }
`;

// Renders the actual hero photograph refracted through the live water surface normals
const RENDER_FRAG = `
  precision highp float;
  uniform sampler2D u_image;
  uniform sampler2D u_water;
  uniform vec2 u_delta;
  uniform vec2 u_canvasSize;
  uniform vec2 u_imageSize;
  varying vec2 v_uv;

  vec2 coverUv(vec2 uv) {
    float canvasAspect = u_canvasSize.x / max(u_canvasSize.y, 1.0);
    float imgAspect = u_imageSize.x / max(u_imageSize.y, 1.0);
    vec2 scale = vec2(1.0);
    if (canvasAspect > imgAspect) {
      scale.y = imgAspect / canvasAspect;
    } else {
      scale.x = canvasAspect / imgAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    float hC = texture2D(u_water, v_uv).r;
    float hL = texture2D(u_water, v_uv - vec2(u_delta.x, 0.0)).r;
    float hR = texture2D(u_water, v_uv + vec2(u_delta.x, 0.0)).r;
    float hD = texture2D(u_water, v_uv - vec2(0.0, u_delta.y)).r;
    float hU = texture2D(u_water, v_uv + vec2(0.0, u_delta.y)).r;

    vec2 grad = vec2(hR - hL, hU - hD);
    vec3 normal = normalize(vec3(-grad.x * 3.8, -grad.y * 3.8, 1.0));

    // Real optical refraction bending the hero photograph pixels
    vec2 refracted = clamp(v_uv + grad * 0.075, 0.001, 0.999);
    vec2 imgUv = coverUv(vec2(refracted.x, 1.0 - refracted.y));
    vec3 col = texture2D(u_image, clamp(imgUv, 0.001, 0.999)).rgb;

    // Subtle crisp chromatic shimmer along strong wave crests
    vec2 imgUvR = coverUv(vec2(clamp(v_uv.x + grad.x * 0.088, 0.001, 0.999), 1.0 - refracted.y));
    col.r = mix(col.r, texture2D(u_image, clamp(imgUvR, 0.001, 0.999)).r, 0.25);

    // Physical Fresnel specular sunlight glint on water crests
    vec3 lightDir = normalize(vec3(-0.35, 0.65, 1.0));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 42.0);
    col += vec3(0.85, 0.96, 1.0) * spec * 0.72;

    // Very light caustic brightness modulation matching wave depth
    col += vec3(0.18, 0.42, 0.62) * (hC * 0.22);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const p = gl.createProgram();
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    gl.deleteProgram(p);
    return null;
  }
  return p;
}

const WaterCanvas = forwardRef(function WaterCanvas({ className = '', desktopSrc = '/images/hero-split.jpg', mobileSrc = '/images/hero-mobile.jpg' }, ref) {
  const canvasRef = useRef(null);
  const dropQueueRef = useRef([]);
  const lastMoveRef = useRef(0);

  useImperativeHandle(ref, () => ({
    spawnRipple(clientX, clientY, strength = 1) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const now = performance.now();
      if (strength <= 1 && now - lastMoveRef.current < 28) return;
      lastMoveRef.current = now;

      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (clientX - rect.left) / rect.width;
      const ny = 1.0 - (clientY - rect.top) / rect.height;
      if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;

      dropQueueRef.current.push({
        x: nx,
        y: ny,
        radius: strength > 1.1 ? 0.055 : 0.036,
        strength: strength > 1.1 ? 0.24 : 0.11
      });
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return;

    // Require float or half-float texture support for smooth wave propagation
    const floatExt = gl.getExtension('OES_texture_float');
    const halfExt = gl.getExtension('OES_texture_half_float');
    const texType = floatExt ? gl.FLOAT : halfExt ? halfExt.HALF_FLOAT_OES : null;
    if (floatExt) gl.getExtension('OES_texture_float_linear');
    if (halfExt) gl.getExtension('OES_texture_half_float_linear');
    if (!texType) return;

    const dropProg = createProgram(gl, QUAD_VERT, DROP_FRAG);
    const updateProg = createProgram(gl, QUAD_VERT, UPDATE_FRAG);
    const renderProg = createProgram(gl, QUAD_VERT, RENDER_FRAG);
    if (!dropProg || !updateProg || !renderProg) return;

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const makeSimTarget = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SIM_RES, SIM_RES, 0, gl.RGBA, texType, null);

      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      return { tex, fbo, ok };
    };

    let targetA = makeSimTarget();
    let targetB = makeSimTarget();
    if (!targetA.ok || !targetB.ok) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return;
    }

    // Load actual hero photograph into WebGL texture
    const imgTex = gl.createTexture();
    let imageReady = false;
    let imgSize = { w: 1600, h: 900 };
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgSize = { w: img.naturalWidth || 1600, h: img.naturalHeight || 900 };
      gl.bindTexture(gl.TEXTURE_2D, imgTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      imageReady = true;
      canvas.style.opacity = '1';
      // Initial welcoming gentle ripple across the photo
      dropQueueRef.current.push({ x: 0.5, y: 0.5, radius: 0.065, strength: 0.16 });
    };
    const isMobile = window.innerWidth < 768;
    img.src = isMobile ? mobileSrc : desktopSrc;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
    };
    resize();
    window.addEventListener('resize', resize);

    const bindQuad = (prog) => {
      gl.useProgram(prog);
      const loc = gl.getAttribLocation(prog, 'a_pos');
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    };

    const swap = () => {
      const tmp = targetA;
      targetA = targetB;
      targetB = tmp;
    };

    let rafId;
    let frame = 0;

    const render = () => {
      rafId = requestAnimationFrame(render);
      if (!imageReady || document.visibilityState !== 'visible') return;
      frame++;

      // Gentle ambient raindrop ripple so the photo always feels alive like liquid water
      if (frame % 135 === 0) {
        dropQueueRef.current.push({
          x: 0.18 + Math.random() * 0.64,
          y: 0.2 + Math.random() * 0.6,
          radius: 0.04,
          strength: 0.08
        });
      }

      // 1. Apply queued mouse/touch/click water drops
      const queue = dropQueueRef.current;
      while (queue.length > 0) {
        const d = queue.shift();
        gl.bindFramebuffer(gl.FRAMEBUFFER, targetB.fbo);
        gl.viewport(0, 0, SIM_RES, SIM_RES);
        bindQuad(dropProg);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, targetA.tex);
        gl.uniform1i(gl.getUniformLocation(dropProg, 'u_tex'), 0);
        gl.uniform2f(gl.getUniformLocation(dropProg, 'u_center'), d.x, d.y);
        gl.uniform1f(gl.getUniformLocation(dropProg, 'u_radius'), d.radius);
        gl.uniform1f(gl.getUniformLocation(dropProg, 'u_strength'), d.strength);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        swap();
      }

      // 2. Propagate physical 2D water waves (2 sub-steps for smooth silky speed)
      for (let s = 0; s < 2; s++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, targetB.fbo);
        gl.viewport(0, 0, SIM_RES, SIM_RES);
        bindQuad(updateProg);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, targetA.tex);
        gl.uniform1i(gl.getUniformLocation(updateProg, 'u_tex'), 0);
        gl.uniform2f(gl.getUniformLocation(updateProg, 'u_delta'), 1 / SIM_RES, 1 / SIM_RES);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        swap();
      }

      // 3. Render the refracted hero photograph directly to screen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      bindQuad(renderProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, imgTex);
      gl.uniform1i(gl.getUniformLocation(renderProg, 'u_image'), 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, targetA.tex);
      gl.uniform1i(gl.getUniformLocation(renderProg, 'u_water'), 1);
      gl.uniform2f(gl.getUniformLocation(renderProg, 'u_delta'), 1 / SIM_RES, 1 / SIM_RES);
      gl.uniform2f(gl.getUniformLocation(renderProg, 'u_canvasSize'), canvas.width, canvas.height);
      gl.uniform2f(gl.getUniformLocation(renderProg, 'u_imageSize'), imgSize.w, imgSize.h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    render();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [desktopSrc, mobileSrc]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ opacity: 0, transition: 'opacity 0.55s ease' }}
      className={`pointer-events-none select-none ${className}`}
    />
  );
});

export default WaterCanvas;
