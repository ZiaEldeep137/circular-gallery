const images = [
  {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80",
    alt: "Mountain lake under the peaks",
    caption: "Mountain lake under the peaks"
  },
  {
    src: "https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=900&q=80",
    alt: "Neon city at night",
    caption: "Neon city lights at night"
  },
  {
    src: "https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=900&q=80",
    alt: "Waterfall in a green forest",
    caption: "Waterfall hidden in the forest"
  }
];

const thumbImages = [
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=240&q=80",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=240&q=80",
  "https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=240&q=80",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=240&q=80",
  "https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=240&q=80",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=240&q=80",
  "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=240&q=80",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=240&q=80",
  "https://images.unsplash.com/photo-1499002238440-d264edd596ec?w=240&q=80",
  "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=240&q=80",
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=240&q=80"
];

const stage = document.getElementById("stage");
const thumbsWrap = document.getElementById("thumbs");
const caption = document.getElementById("caption");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const dotsWrap = document.getElementById("dots");
const canvas = document.getElementById("glCanvas");

let current = 0;
let animating = false;
let headIndex = 0;

const dots = images.map(function () {
  const dot = document.createElement("span");
  dot.className = "dot";
  dotsWrap.appendChild(dot);
  return dot;
});

function updateDots() {
  dots.forEach(function (dot, i) {
    dot.classList.toggle("active", i === current);
  });
  caption.textContent = images[current].caption;
}

const thumbItems = [];
for (let i = 0; i < 12; i++) {
  const el = document.createElement("div");
  el.className = "thumb";
  const img = document.createElement("img");
  img.alt = "";
  el.appendChild(img);
  thumbsWrap.appendChild(el);
  thumbItems.push({ el: el, img: img, slot: i, imgIndex: i % thumbImages.length, spare: i === 11 });
  if (i < 11) {
    img.src = thumbImages[i];
  } else {
    el.style.opacity = "0";
    el.style.visibility = "hidden";
  }
}

function layoutThumbs() {
  const size = stage.clientWidth;
  const orbit = size * 0.385;
  thumbItems.forEach(function (item) {
    if (item.spare) {
      return;
    }
    const angle = (135 + item.slot * 27) * Math.PI / 180;
    const x = Math.cos(angle) * orbit;
    const y = Math.sin(angle) * orbit;
    item.el.style.transform = "translate(-50%, -50%) translate(" + x + "px, " + y + "px)";
  });
}

function easeInOut(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function animateThumbs(sign) {
  const spare = thumbItems.find(function (item) { return item.spare; });
  const active = thumbItems.filter(function (item) { return !item.spare; });
  const enteringIndex = sign > 0
    ? (headIndex - 1 + thumbImages.length) % thumbImages.length
    : (headIndex + 11) % thumbImages.length;
  spare.img.src = thumbImages[enteringIndex];
  spare.imgIndex = enteringIndex;
  spare.slot = sign > 0 ? 0 : 10;
  spare.spare = false;
  spare.el.style.visibility = "visible";
  spare.el.style.opacity = "0";

  const moves = active.map(function (item) {
    return { item: item, from: item.slot, to: item.slot + sign, entering: false };
  });
  moves.push({ item: spare, from: spare.slot, to: spare.slot, entering: true });
  layoutThumbs();

  const delay = 170;
  const duration = 980;
  const start = performance.now();

  function frame(now) {
    const raw = Math.min(1, Math.max(0, (now - start - delay) / duration));
    const t = easeInOut(raw);
    moves.forEach(function (move) {
      move.item.slot = move.from + (move.to - move.from) * t;
      if (move.entering) {
        move.item.el.style.opacity = String(t);
      } else if (move.to < 0 || move.to > 10) {
        move.item.el.style.opacity = String(1 - t);
      }
    });
    layoutThumbs();
    if (raw < 1) {
      requestAnimationFrame(frame);
    } else {
      moves.forEach(function (move) {
        if (!move.entering && (move.to < 0 || move.to > 10)) {
          move.item.spare = true;
          move.item.el.style.visibility = "hidden";
          move.item.el.style.opacity = "0";
        } else {
          move.item.el.style.opacity = "1";
        }
      });
      headIndex = sign > 0
        ? (headIndex - 1 + thumbImages.length) % thumbImages.length
        : (headIndex + 1) % thumbImages.length;
      layoutThumbs();
    }
  }
  requestAnimationFrame(frame);
}

const gl = canvas.getContext("webgl", { alpha: false });
const vertexSource = "attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }";
const fragmentSource = [
  "precision mediump float;",
  "varying vec2 vUv;",
  "uniform sampler2D uOld;",
  "uniform sampler2D uNew;",
  "uniform vec2 uCoverOld;",
  "uniform vec2 uCoverNew;",
  "uniform float uProgress;",
  "uniform float uDirection;",
  "vec2 swirlPoint(vec2 p, float r, float swirl, float extra) {",
  "  float angle = uDirection * (swirl * 2.3 * pow(max(0.0, 1.15 - r), 1.4) + extra);",
  "  float c = cos(angle);",
  "  float s = sin(angle);",
  "  vec2 q = mat2(c, -s, s, c) * p;",
  "  q *= 1.0 + 0.6 * swirl * max(0.0, 1.0 - r);",
  "  return q;",
  "}",
  "vec4 sampleSwirl(sampler2D tex, vec2 cover, vec2 p, float r, float swirl) {",
  "  vec4 color = vec4(0.0);",
  "  for (int i = 0; i < 5; i++) {",
  "    float extra = (float(i) - 2.0) * 0.07 * swirl;",
  "    vec2 q = swirlPoint(p, r, swirl, extra);",
  "    vec2 uv = q * 0.5 + 0.5;",
  "    uv = 0.5 + (uv - 0.5) * cover;",
  "    color += texture2D(tex, clamp(uv, 0.001, 0.999));",
  "  }",
  "  return color / 5.0;",
  "}",
  "void main() {",
  "  vec2 p = vUv * 2.0 - 1.0;",
  "  float r = length(p);",
  "  p *= 1.0 - 0.1 * (1.0 - r * r);",
  "  float swirl = sin(3.14159265 * uProgress);",
  "  vec4 oldColor = sampleSwirl(uOld, uCoverOld, p, r, swirl);",
  "  vec4 newColor = sampleSwirl(uNew, uCoverNew, p, r, swirl);",
  "  float mixAmount = smoothstep(0.32, 0.68, uProgress);",
  "  vec4 color = mix(oldColor, newColor, mixAmount);",
  "  color.rgb *= 1.0 - 0.16 * smoothstep(0.72, 1.0, r);",
  "  gl_FragColor = color;",
  "}"
].join("\n");

function compile(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

const program = gl.createProgram();
gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
gl.linkProgram(program);
gl.useProgram(program);

const buffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
const aPos = gl.getAttribLocation(program, "aPos");
gl.enableVertexAttribArray(aPos);
gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

const uniforms = {
  old: gl.getUniformLocation(program, "uOld"),
  next: gl.getUniformLocation(program, "uNew"),
  coverOld: gl.getUniformLocation(program, "uCoverOld"),
  coverNew: gl.getUniformLocation(program, "uCoverNew"),
  progress: gl.getUniformLocation(program, "uProgress"),
  direction: gl.getUniformLocation(program, "uDirection")
};

const textures = images.map(function () {
  return { tex: null, cover: [1, 1], ready: false };
});

function loadTexture(index) {
  return new Promise(function (resolve) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = function () {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      const aspect = img.naturalWidth / img.naturalHeight;
      textures[index].tex = tex;
      textures[index].cover = aspect > 1 ? [1 / aspect, 1] : [1, aspect];
      textures[index].ready = true;
      resolve();
    };
    img.onerror = function () { resolve(); };
    img.src = images[index].src;
  });
}

function draw(progress, oldIndex, newIndex, direction) {
  if (!textures[oldIndex].ready || !textures[newIndex].ready) {
    return;
  }
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, textures[oldIndex].tex);
  gl.uniform1i(uniforms.old, 0);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, textures[newIndex].tex);
  gl.uniform1i(uniforms.next, 1);
  gl.uniform2fv(uniforms.coverOld, textures[oldIndex].cover);
  gl.uniform2fv(uniforms.coverNew, textures[newIndex].cover);
  gl.uniform1f(uniforms.progress, progress);
  gl.uniform1f(uniforms.direction, direction);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

function goTo(nextIndex, sign, button) {
  if (animating) {
    return;
  }
  const target = (nextIndex + images.length) % images.length;
  if (target === current) {
    return;
  }
  animating = true;
  button.classList.add("flash");
  setTimeout(function () { button.classList.remove("flash"); }, 480);
  animateThumbs(sign);
  const from = current;
  current = target;
  updateDots();
  const duration = 1220;
  const start = performance.now();
  function frame(now) {
    const raw = Math.min(1, (now - start) / duration);
    draw(easeInOut(raw), from, target, sign);
    if (raw < 1) {
      requestAnimationFrame(frame);
    } else {
      draw(0, target, target, sign);
      animating = false;
    }
  }
  requestAnimationFrame(frame);
}

prevBtn.addEventListener("click", function () {
  goTo(current + 1, 1, prevBtn);
});

nextBtn.addEventListener("click", function () {
  goTo(current - 1, -1, nextBtn);
});

window.addEventListener("resize", layoutThumbs);
layoutThumbs();
updateDots();
Promise.all(images.map(function (_, i) { return loadTexture(i); })).then(function () {
  draw(0, 0, 0, 1);
});

const codeButtons = document.querySelectorAll(".code-btn");
const codePanel = document.getElementById("codePanel");
const codeName = document.getElementById("codeName");
const codeView = document.getElementById("codeView");
const copyBtn = document.getElementById("copyBtn");
let openFile = null;

codeButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    const file = btn.dataset.file;
    if (openFile === file) {
      openFile = null;
      codePanel.hidden = true;
      btn.classList.remove("active");
      return;
    }
    openFile = file;
    codeButtons.forEach(function (b) {
      b.classList.toggle("active", b === btn);
    });
    codePanel.hidden = false;
    codeName.textContent = file;
    codeView.textContent = "Loading...";
    copyBtn.textContent = "Copy";
    fetch(file + "?v=" + Date.now())
      .then(function (res) {
        if (!res.ok) {
          throw new Error("not ok");
        }
        return res.text();
      })
      .then(function (text) {
        if (openFile === file) {
          codeView.textContent = text;
        }
      })
      .catch(function () {
        if (openFile === file) {
          codeView.textContent = "Could not load " + file + ". Open the project through a server or GitHub Pages and try again.";
        }
      });
  });
});

copyBtn.addEventListener("click", function () {
  const text = codeView.textContent;
  function done() {
    copyBtn.textContent = "Copied!";
    setTimeout(function () {
      copyBtn.textContent = "Copy";
    }, 1500);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(function () {
      copyBtn.textContent = "Copy failed";
    });
  } else {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    done();
  }
});
