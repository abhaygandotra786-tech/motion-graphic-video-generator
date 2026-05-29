/* ============================================================
   Swishly — Three.js Engine
   Shared 3D scene runtime for premium templates.
   Handles: renderer, camera, lights, env, post-processing-style glow.
   ============================================================ */
(function (global) {
  'use strict';

  // Create a 3D scene mounted in a host element. Returns helpers.
  function create(host, opts) {
    opts = opts || {};
    var w = host.clientWidth || 1080;
    var h = host.clientHeight || 1920;

    var scene = new THREE.Scene();
    scene.background = null; // transparent — host bg shows through

    var camera = new THREE.PerspectiveCamera(opts.fov || 35, w / h, 0.1, 200);
    camera.position.set(0, 0, opts.cameraZ || 8);

    var renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = opts.exposure || 1.1;
    renderer.shadowMap.enabled = !!opts.shadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    host.appendChild(renderer.domElement);

    // Lights
    var ambient = new THREE.AmbientLight(0xffffff, opts.ambient || 0.4);
    scene.add(ambient);
    var key = new THREE.DirectionalLight(0xffffff, opts.keyLight || 1.2);
    key.position.set(3, 4, 5);
    if (opts.shadows) key.castShadow = true;
    scene.add(key);
    var rim = new THREE.DirectionalLight(opts.rimColor || 0xa78bfa, opts.rimLight || 0.8);
    rim.position.set(-4, 2, -3);
    scene.add(rim);
    var fill = new THREE.PointLight(opts.fillColor || 0xf472b6, opts.fillLight || 0.6, 20);
    fill.position.set(0, -3, 4);
    scene.add(fill);

    // Procedural environment (gradient sphere) for fake reflections
    var envTexture = createEnvMap(opts.envColors || ['#1a0b3a', '#7c3aed', '#0a0a0f']);
    scene.environment = envTexture;

    // Animation loop
    var rafId = null;
    var running = false;
    var onUpdate = null;
    function loop() {
      if (!running) return;
      if (onUpdate) onUpdate();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(loop);
    }
    function start(fn) {
      onUpdate = fn || onUpdate;
      if (!running) { running = true; loop(); }
    }
    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
    }
    function dispose() {
      stop();
      // Dispose all geometries/materials in the scene
      scene.traverse(function (obj) {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach(function (m) {
            Object.keys(m).forEach(function (key) {
              if (m[key] && m[key].isTexture) m[key].dispose();
            });
            m.dispose();
          });
        }
      });
      if (envTexture) envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    }

    // Resize handler — caller must invoke when host resizes
    function resize() {
      var newW = host.clientWidth || w;
      var newH = host.clientHeight || h;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    }

    return {
      scene: scene,
      camera: camera,
      renderer: renderer,
      lights: { ambient: ambient, key: key, rim: rim, fill: fill },
      start: start,
      stop: stop,
      dispose: dispose,
      resize: resize
    };
  }

  // Create a procedural cube environment map from gradient colors
  function createEnvMap(colors) {
    var canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    var ctx = canvas.getContext('2d');
    var grad = ctx.createLinearGradient(0, 0, 0, 128);
    colors.forEach(function (c, i) {
      grad.addColorStop(i / (colors.length - 1), c);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    var tex = new THREE.CanvasTexture(canvas);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // ============================================================
  // HELPERS — common 3D primitives with premium materials
  // ============================================================

  // Glossy metallic material
  function metalMat(opts) {
    opts = opts || {};
    return new THREE.MeshStandardMaterial({
      color: opts.color || 0xa78bfa,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.85,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.15,
      envMapIntensity: opts.envMapIntensity || 1.5
    });
  }

  // Glass / frosted material
  function glassMat(opts) {
    opts = opts || {};
    return new THREE.MeshPhysicalMaterial({
      color: opts.color || 0xffffff,
      metalness: 0,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.05,
      transmission: opts.transmission !== undefined ? opts.transmission : 0.9,
      thickness: opts.thickness || 1.2,
      ior: opts.ior || 1.5,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.95
    });
  }

  // Glowing emissive material
  function glowMat(opts) {
    opts = opts || {};
    return new THREE.MeshStandardMaterial({
      color: opts.color || 0xffffff,
      emissive: opts.emissive || opts.color || 0xa78bfa,
      emissiveIntensity: opts.intensity || 1.5,
      roughness: 0.4,
      metalness: 0
    });
  }

  // Holographic / iridescent material
  function holoMat(opts) {
    opts = opts || {};
    return new THREE.MeshPhysicalMaterial({
      color: opts.color || 0xffffff,
      metalness: 0.7,
      roughness: 0.1,
      iridescence: 1,
      iridescenceIOR: 1.4,
      iridescenceThicknessRange: [100, 800],
      envMapIntensity: 2
    });
  }

  global.SwishlyThree = {
    create: create,
    metalMat: metalMat,
    glassMat: glassMat,
    glowMat: glowMat,
    holoMat: holoMat,
    available: typeof THREE !== 'undefined'
  };
})(window);
