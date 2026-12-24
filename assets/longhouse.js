/* The Longhouse — client side
   Two things live here:
   1. The hero atmosphere: a small WebGL fragment shader (fog, weather, embers, firelight).
      If WebGL is unavailable it folds into a CSS fallback.
   2. The floorplan explorer: selecting a room reads from window.LONGHOUSE and updates the panel.
   No network requests, no dependencies, no tracking. */

(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     WebGL atmosphere
     --------------------------------------------------------------------- */

  var VERT = [
    'attribute vec2 aPos;',
    'void main() { gl_Position = vec4(aPos, 0.0, 1.0); }'
  ].join('\n');

  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes;',
    'uniform float uTime;',
    'uniform float uSnow;',
    'uniform float uRain;',
    'uniform float uFog;',
    'uniform float uGale;',
    'uniform float uCloud;',
    'uniform float uFire;',
    '',
    'float hash21(vec2 p) {',
    '  p = fract(p * vec2(123.34, 456.21));',
    '  p += dot(p, p + 45.32);',
    '  return fract(p.x * p.y);',
    '}',
    'float vnoise(vec2 p) {',
    '  vec2 i = floor(p);',
    '  vec2 f = fract(p);',
    '  f = f * f * (3.0 - 2.0 * f);',
    '  float a = hash21(i);',
    '  float b = hash21(i + vec2(1.0, 0.0));',
    '  float c = hash21(i + vec2(0.0, 1.0));',
    '  float d = hash21(i + vec2(1.0, 1.0));',
    '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
    '}',
    'float fbm(vec2 p) {',
    '  float v = 0.0;',
    '  float a = 0.5;',
    '  mat2 R = mat2(0.8, 0.6, -0.6, 0.8);',
    '  for (int i = 0; i < 4; i++) {',
    '    v += a * vnoise(p);',
    '    p = R * p * 2.03;',
    '    a *= 0.5;',
    '  }',
    '  return v;',
    '}',
    'float rainLayer(vec2 uv, float t, float scale, float speed, float slant) {',
    '  vec2 q = vec2(uv.x * scale + uv.y * slant, uv.y * scale + t * speed);',
    '  vec2 id = floor(q);',
    '  vec2 f = fract(q);',
    '  float n = hash21(id);',
    '  float col = smoothstep(0.06, 0.0, abs(f.x - (0.2 + 0.6 * fract(n * 19.3))));',
    '  float seg = smoothstep(0.0, 0.28, f.y) * smoothstep(1.0, 0.55, f.y);',
    '  return col * seg * step(0.52, fract(n * 7.13));',
    '}',
    'float galeLayer(vec2 uv, float t, float scale, float speed) {',
    '  vec2 q = vec2(uv.x * scale - t * speed, uv.y * scale * 2.2);',
    '  vec2 id = floor(q);',
    '  vec2 f = fract(q);',
    '  float n = hash21(id + 3.1);',
    '  float line = smoothstep(0.065, 0.0, abs(f.y - (0.2 + 0.6 * fract(n * 11.7))));',
    '  float streak = smoothstep(0.0, 0.22, f.x) * smoothstep(1.0, 0.55, f.x);',
    '  return line * streak * step(0.6, fract(n * 5.3));',
    '}',
    '',
    'void main() {',
    '  vec2 uv = gl_FragCoord.xy / uRes;',
    '  float aspect = uRes.x / uRes.y;',
    '  float t = mod(uTime, 3600.0);',
    '  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);',
    '',
    '  /* night sky: deep blue-black at the top, a warmer dark near the ground */',
    '  vec3 col = mix(vec3(0.050, 0.064, 0.080), vec3(0.013, 0.019, 0.032), smoothstep(0.0, 1.0, uv.y));',
    '  col += vec3(0.055, 0.032, 0.020) * (1.0 - smoothstep(0.0, 0.45, uv.y));',
    '',
    '  /* stars on open nights */',
    '  vec2 sg = floor(uv * vec2(aspect * 110.0, 110.0));',
    '  float star = pow(hash21(sg), 42.0);',
    '  float twinkle = 0.72 + 0.28 * sin(t * (0.8 + hash21(sg + 2.0) * 2.2) + hash21(sg + 5.0) * 20.0);',
    '  star *= twinkle * smoothstep(0.28, 0.72, uv.y) * (1.0 - smoothstep(0.25, 0.8, uCloud));',
    '  col += vec3(0.78, 0.84, 0.96) * star * 3.6;',
    '',
    '  /* moon: a low glow in the upper right, dimmed by cloud */',
    '  vec2 moonPos = vec2(0.30, 0.19);',
    '  float md = length(p - moonPos);',
    '  float moonClear = 1.0 - 0.78 * uCloud;',
    '  col += vec3(0.42, 0.49, 0.46) * 0.115 * exp(-md * 3.2) * moonClear;',
    '  col += vec3(0.92, 0.86, 0.72) * 0.20 * smoothstep(0.080, 0.062, md) * moonClear;',
    '',
    '  /* moving fog and cloud bands */',
    '  float fog1 = fbm(vec2(p.x * 1.5 + t * 0.013, p.y * 2.1 - t * 0.006));',
    '  float fog2 = fbm(vec2(p.x * 2.8 - t * 0.019 + 7.3, p.y * 3.3 + 1.7));',
    '  float fogBand = smoothstep(0.34, 0.86, fog1 * 0.64 + fog2 * 0.46);',
    '  float low = 1.0 - 0.55 * smoothstep(0.15, 0.95, uv.y);',
    '  col += vec3(0.26, 0.32, 0.37) * fogBand * low * (0.055 + uFog * 0.30 + uCloud * 0.15);',
    '',
    '  /* hearth light rising from the bottom right, where the hero card sits */',
    '  vec2 h = vec2((uv.x - 0.70) * aspect, (uv.y - 0.01) * 1.35);',
    '  float hr = length(h);',
    '  float flick = 0.82 + 0.12 * sin(t * 2.7) + 0.06 * sin(t * 7.3 + 1.7) + 0.05 * sin(t * 13.1);',
    '  col += vec3(1.00, 0.43, 0.15) * exp(-hr * 3.4) * uFire * flick * 0.36;',
    '  col += vec3(1.00, 0.62, 0.30) * exp(-hr * 6.4) * uFire * flick * 0.20;',
    '',
    '  /* embers drifting up from the hearth */',
    '  for (int i = 0; i < 26; i++) {',
    '    float fi = float(i);',
    '    float sx = hash21(vec2(fi, 2.7));',
    '    float sy = hash21(vec2(fi, 9.1));',
    '    float speed = 0.022 + 0.034 * sx;',
    '    float life = fract(sy + t * speed);',
    '    float ang = t * (0.45 + sx) + fi * 1.7;',
    '    vec2 pos = vec2(0.70 + (sx - 0.5) * 0.44 + sin(ang) * 0.028 + life * 0.08, 0.01 + life * 0.64);',
    '    vec2 d = (uv - pos) * vec2(aspect, 1.0);',
    '    float spark = smoothstep(0.0075, 0.0, length(d));',
    '    float fade = smoothstep(0.0, 0.10, life) * (1.0 - smoothstep(0.55, 1.0, life));',
    '    spark *= 0.62 + 0.38 * sin(t * 8.5 + fi * 5.0);',
    '    col += vec3(1.0, 0.52, 0.18) * spark * fade * uFire * 0.95;',
    '  }',
    '',
    '  /* rain: two slanted layers */',
    '  float rain = rainLayer(uv, t, 11.0, 1.25, 2.2) + 0.7 * rainLayer(uv + vec2(0.37, 0.11), t, 17.0, 2.05, 2.7);',
    '  col += vec3(0.48, 0.60, 0.72) * rain * uRain * 0.32;',
    '',
    '  /* gale: long horizontal streaks */',
    '  float gale = galeLayer(uv, t, 2.0, 0.48) + 0.7 * galeLayer(uv + vec2(0.23, 0.37), t, 3.3, 0.76);',
    '  col += vec3(0.68, 0.75, 0.81) * gale * uGale * 0.22;',
    '',
    '  /* snow: slow round flakes that drift and twinkle */',
    '  for (int i = 0; i < 36; i++) {',
    '    float fi = float(i);',
    '    float sx = hash21(vec2(fi, 1.31));',
    '    float sy = hash21(vec2(fi, 4.77));',
    '    float speed = 0.024 + 0.036 * hash21(vec2(fi, 8.2));',
    '    float y = fract(sy - t * speed + 1.0);',
    '    float x = fract(sx + t * (0.006 + 0.012 * (sx - 0.5)) + sin(t * (0.4 + sx) + fi * 2.1) * 0.018 + y * 0.035);',
    '    vec2 d = (uv - vec2(x, y)) * vec2(aspect, 1.0);',
    '    float rad = mix(0.0036, 0.0105, hash21(vec2(fi, 6.3)));',
    '    float flake = smoothstep(rad * 2.2, rad * 0.3, length(d));',
    '    flake *= 0.55 + 0.45 * sin(t * (1.1 + sx * 1.8) + fi * 3.1);',
    '    col += vec3(0.82, 0.88, 0.93) * flake * uSnow * 0.66;',
    '  }',
    '',
    '  /* vignette and a touch of film grain to stop banding */',
    '  float vig = smoothstep(1.05, 0.25, length((uv - 0.5) * vec2(1.12, 1.0)));',
    '  col *= 0.70 + 0.30 * vig;',
    '  col += (hash21(uv * uRes + fract(t)) - 0.5) / 255.0;',
    '',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function initAtmosphere() {
    var canvas = document.getElementById('atmosphere');
    if (!canvas) return;
    var hero = canvas.closest('.hero') || canvas.parentNode;

    var weather = canvas.getAttribute('data-weather') || 'overcast';
    var cloud = parseFloat(canvas.getAttribute('data-cloud')) || 0.5;
    var fire = parseFloat(canvas.getAttribute('data-fire'));
    if (isNaN(fire)) fire = 1.0;
    var flags = { snow: 0, rain: 0, fog: 0, gale: 0 };
    if (weather === 'fog') { flags.fog = 1; }
    else if (weather === 'rain') { flags.rain = 1; }
    else if (weather === 'sleet') { flags.rain = 0.55; flags.snow = 0.32; }
    else if (weather === 'snow') { flags.snow = 1; }
    else if (weather === 'gale') { flags.rain = 0.22; flags.gale = 1; }
    else if (weather === 'overcast') { flags.fog = 0.25; }

    function fallback() {
      hero.classList.add('no-webgl');
      canvas.style.display = 'none';
    }

    var gl = null;
    try {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' })
        || canvas.getContext('experimental-webgl', { antialias: false, alpha: false });
    } catch (e) { gl = null; }
    if (!gl) { fallback(); return; }

    function compile(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        var log = gl.getShaderInfoLog(sh);
        gl.deleteShader(sh);
        throw new Error('shader: ' + log);
      }
      return sh;
    }

    var program;
    try {
      var vs = compile(gl.VERTEX_SHADER, VERT);
      var fs = compile(gl.FRAGMENT_SHADER, FRAG);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error('link: ' + gl.getProgramInfoLog(program));
      }
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    } catch (err) {
      if (window.console && console.warn) console.warn('[Longhouse] atmosphere shader unavailable:', err.message);
      fallback();
      return;
    }

    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(program, 'aPos');
    gl.useProgram(program);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    var loc = {
      res: gl.getUniformLocation(program, 'uRes'),
      time: gl.getUniformLocation(program, 'uTime'),
      snow: gl.getUniformLocation(program, 'uSnow'),
      rain: gl.getUniformLocation(program, 'uRain'),
      fog: gl.getUniformLocation(program, 'uFog'),
      gale: gl.getUniformLocation(program, 'uGale'),
      cloud: gl.getUniformLocation(program, 'uCloud'),
      fire: gl.getUniformLocation(program, 'uFire')
    };
    gl.uniform1f(loc.snow, flags.snow);
    gl.uniform1f(loc.rain, flags.rain);
    gl.uniform1f(loc.fog, flags.fog);
    gl.uniform1f(loc.gale, flags.gale);
    gl.uniform1f(loc.cloud, cloud);
    gl.uniform1f(loc.fire, fire);

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var running = false;
    var inView = true;
    var rafId = 0;
    var startTime = performance.now();

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, reduceMotion ? 1 : 1.5);
      var w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      var h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(loc.res, canvas.width, canvas.height);
    }

    function frame(now) {
      if (!running) return;
      var t = reduceMotion ? 19.0 : (now - startTime) / 1000.0;
      resize();
      gl.uniform1f(loc.time, t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduceMotion) rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (running) return;
      if (document.hidden) return;
      if (!inView && !reduceMotion) return;
      running = true;
      if (reduceMotion) {
        frame(0);
        running = false;
      } else {
        startTime = performance.now() - 3000;
        rafId = window.requestAnimationFrame(frame);
      }
    }
    function stop() {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    canvas.addEventListener('webglcontextlost', function (ev) {
      ev.preventDefault();
      stop();
      fallback();
    });

    window.addEventListener('resize', function () {
      if (!running && !reduceMotion) start();
      else if (reduceMotion) { running = true; frame(0); running = false; }
    }, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });

    if ('IntersectionObserver' in window) {
      var heroObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          inView = entry.isIntersecting;
          if (inView && !document.hidden) start();
          else if (!inView && !reduceMotion) stop();
        });
      }, { threshold: 0.01 });
      heroObserver.observe(canvas);
    }

    start();
  }

  /* ---------------------------------------------------------------------
     Floorplan explorer
     --------------------------------------------------------------------- */

  function initRooms() {
    var data = window.LONGHOUSE;
    var detail = document.getElementById('room-detail');
    var groups = Array.prototype.slice.call(document.querySelectorAll('.room-group'));
    if (!data || !detail || !groups.length) return;

    function esc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function temp(t) {
      return Number(t).toFixed(1).replace('-', '\u2212') + '\u00b0C';
    }
    function render(roomId) {
      var r = data.rooms && data.rooms[roomId];
      if (!r) return;
      var tags = (r.status || []).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('');
      var deeds = '';
      if (r.occupants && r.occupants.length) {
        deeds = '<ul class="room-deeds">' + r.occupants.map(function (o) {
          return '<li><div class="deed-who"><strong>' + esc(o.name) + '</strong><span>' + esc(o.role) + '</span></div><p>' + esc(o.deed) + '</p></li>';
        }).join('') + '</ul>';
      } else {
        deeds = '<p class="room-empty">' + esc(r.emptyNote || 'No one ended the night here.') + '</p>';
      }
      detail.innerHTML =
        '<div class="room-detail-top"><span class="room-detail-kicker">ROOM</span><span class="room-tags">' + tags + '</span></div>' +
        '<h3>' + esc(r.name) + '</h3>' +
        '<p class="room-detail-sub">' + esc(r.subtitle) + '</p>' +
        '<div class="room-readout"><span class="room-temp">' + temp(r.temp) + '</span><span class="room-damp">damp ' + Number(r.damp).toFixed(2) + '</span></div>' +
        deeds;
    }
    function activate(group) {
      groups.forEach(function (g) {
        g.classList.remove('is-active');
        g.setAttribute('aria-pressed', 'false');
      });
      group.classList.add('is-active');
      group.setAttribute('aria-pressed', 'true');
      render(group.getAttribute('data-room'));
    }
    groups.forEach(function (group) {
      group.addEventListener('click', function () { activate(group); });
      group.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
          ev.preventDefault();
          activate(group);
        }
      });
    });
  }

  function boot() {
    initAtmosphere();
    initRooms();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
