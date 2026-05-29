/* ============================================================
   Swishly — Premium 3D Templates (Three.js powered)
   ============================================================ */
(function () {
  'use strict';
  if (typeof THREE === 'undefined') {
    console.warn('[3D Templates] Three.js not loaded — skipping');
    return;
  }

  // ============================================================
  // TEMPLATE 1: Apple-Style Product Reveal
  // Glass podium + 3D logo box, deep zoom camera, premium lighting
  // ============================================================
  SwishlyTemplates.register({
    id: 'apple-3d-reveal',
    name: '3D Apple Reveal',
    category: 'launch',
    tier: 'premium',
    duration: 8,
    defaults: {
      brand: 'NEXUS',
      tagline: 'Designed for tomorrow.',
      bg1: '#000000',
      bg2: '#1a0a3a',
      logoColor: '#a78bfa',
      glowColor: '#7c3aed'
    },
    schema: [
      { key: 'brand', label: 'Brand', type: 'text' },
      { key: 'tagline', label: 'Tagline', type: 'text' },
      { key: 'bg1', label: 'BG top', type: 'color' },
      { key: 'bg2', label: 'BG bottom', type: 'color' },
      { key: 'logoColor', label: 'Logo color', type: 'color' },
      { key: 'glowColor', label: 'Glow color', type: 'color' }
    ],
    build: function (stage, p) {
      var H = SwishlyTemplates.helpers;
      H.clear(stage);
      var sz = H.stageSize(stage);
      stage.style.background = 'linear-gradient(180deg, ' + p.bg1 + ', ' + p.bg2 + ')';

      var threeHost = H.el('div', { style: {
        position: 'absolute', inset: 0, zIndex: 2
      }});
      stage.appendChild(threeHost);

      // Wait one frame for sizing
      var T = SwishlyThree.create(threeHost, {
        cameraZ: 8,
        envColors: [p.bg1, p.glowColor, p.bg2],
        rimColor: parseInt(p.glowColor.replace('#', '0x')),
        fillColor: parseInt(p.logoColor.replace('#', '0x')),
        exposure: 1.2
      });

      // Glass podium
      var podiumGeo = new THREE.CylinderGeometry(2.2, 2.5, 0.3, 64);
      var podium = new THREE.Mesh(podiumGeo, SwishlyThree.glassMat({
        color: 0xffffff, transmission: 0.85, roughness: 0.08
      }));
      podium.position.y = -1.8;
      T.scene.add(podium);

      // Logo box (rotates above podium)
      var logoGeo = new THREE.BoxGeometry(2, 2, 2);
      var logoMat = SwishlyThree.metalMat({
        color: parseInt(p.logoColor.replace('#', '0x')),
        metalness: 0.9, roughness: 0.1
      });
      var logo = new THREE.Mesh(logoGeo, logoMat);
      logo.position.y = 0.3;
      T.scene.add(logo);

      // Glowing ring under
      var ringGeo = new THREE.TorusGeometry(2.5, 0.05, 16, 64);
      var ring = new THREE.Mesh(ringGeo, SwishlyThree.glowMat({
        color: parseInt(p.glowColor.replace('#', '0x')),
        intensity: 2
      }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -1.6;
      T.scene.add(ring);

      // Floating particles
      var particles = new THREE.Group();
      for (var i = 0; i < 30; i++) {
        var size = 0.02 + Math.random() * 0.04;
        var pgeo = new THREE.SphereGeometry(size, 8, 8);
        var pmat = SwishlyThree.glowMat({
          color: 0xffffff, intensity: 1.5
        });
        var pt = new THREE.Mesh(pgeo, pmat);
        pt.position.set(
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 6,
          (Math.random() - 0.5) * 4
        );
        pt.userData.speed = 0.001 + Math.random() * 0.003;
        particles.add(pt);
      }
      T.scene.add(particles);

      // Text overlay (HTML, since 3D text font loading is heavy)
      var textWrap = H.el('div', { style: {
        position: 'absolute', left: 0, right: 0, bottom: '12%',
        textAlign: 'center', zIndex: 5, pointerEvents: 'none'
      }});
      var brand = H.el('div', { class: 't3d-brand', style: {
        fontFamily: '-apple-system,"SF Pro Display","Inter",sans-serif',
        fontWeight: 700, fontSize: (sz.w * 0.13) + 'px',
        background: 'linear-gradient(180deg, #fff 0%, ' + p.logoColor + ' 100%)',
        WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
        letterSpacing: '-0.04em', lineHeight: 1
      }, text: p.brand });
      var tag = H.el('div', { class: 't3d-tag', style: {
        marginTop: '14px',
        fontFamily: '-apple-system,"SF Pro Display",sans-serif',
        fontWeight: 400, fontSize: (sz.w * 0.028) + 'px',
        color: 'rgba(255,255,255,0.65)'
      }, text: p.tagline });
      textWrap.appendChild(brand);
      textWrap.appendChild(tag);
      stage.appendChild(textWrap);

      // Animation
      var time = 0;
      T.start(function () {
        time += 0.012;
        logo.rotation.y = time * 0.6;
        logo.rotation.x = Math.sin(time * 0.4) * 0.15;
        logo.position.y = 0.3 + Math.sin(time * 1.2) * 0.1;
        ring.rotation.z = time * 0.3;
        particles.children.forEach(function (pt, i) {
          pt.position.y += pt.userData.speed;
          pt.rotation.x = time + i;
          if (pt.position.y > 4) pt.position.y = -4;
        });
      });

      // GSAP timeline (for reveal + camera dolly)
      var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
      tl.from(T.camera.position, { z: 14, duration: 2.5, ease: 'power3.out' }, 0);
      tl.from(logo.scale, { x: 0, y: 0, z: 0, duration: 1.4, ease: 'back.out(1.7)' }, 0.5);
      tl.from(podium.scale, { x: 0, z: 0, duration: 1, ease: 'expo.out' }, 0.3);
      tl.from(ring.scale, { x: 0, z: 0, duration: 1, ease: 'expo.out' }, 0.6);
      tl.from(brand, { y: 40, opacity: 0, filter: 'blur(20px)', duration: 1.2 }, 1.5);
      tl.from(tag, { y: 20, opacity: 0, filter: 'blur(10px)', duration: 0.9 }, 2.0);
      tl.to(logo.rotation, { y: '+=' + (Math.PI * 2), duration: 4, ease: 'none' }, '>0.2');

      // Cleanup hook
      stage._threeDispose = T.dispose;
      return { timeline: tl };
    }
  });
})();


/* ============================================================
   TEMPLATE 2: 3D Kinetic Typography (camera dolly through text)
   ============================================================ */
(function () {
  if (typeof THREE === 'undefined') return;

  // Extruded text using a procedural "block letter" approach (no font loader needed)
  function makeTextBlock(text, color, size) {
    var group = new THREE.Group();
    // Simple approach: create a plane with canvas texture for each line
    var canvas = document.createElement('canvas');
    canvas.width = 2048; canvas.height = 512;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillRect(0, 0, 2048, 512);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 380px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text || '', 1024, 256);
    var tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    var aspect = 2048 / 512;
    var geo = new THREE.PlaneGeometry(size * aspect, size);
    // Front face (lit/colored)
    var matFront = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      color: color,
      emissive: color,
      emissiveIntensity: 0.3,
      metalness: 0.2,
      roughness: 0.4,
      side: THREE.DoubleSide
    });
    var mesh = new THREE.Mesh(geo, matFront);
    group.add(mesh);
    return group;
  }

  SwishlyTemplates.register({
    id: 'kinetic-3d',
    name: '3D Kinetic Type',
    category: 'text',
    tier: 'premium',
    duration: 9,
    defaults: {
      l1: 'BIGGER',
      l2: 'BOLDER',
      l3: 'BETTER',
      bg1: '#000000',
      bg2: '#1a0b3a',
      c1: '#ffffff',
      c2: '#a78bfa',
      c3: '#f472b6'
    },
    schema: [
      { key: 'l1', label: 'Line 1', type: 'text' },
      { key: 'l2', label: 'Line 2', type: 'text' },
      { key: 'l3', label: 'Line 3', type: 'text' },
      { key: 'bg1', label: 'BG 1', type: 'color' },
      { key: 'bg2', label: 'BG 2', type: 'color' },
      { key: 'c1', label: 'Color 1', type: 'color' },
      { key: 'c2', label: 'Color 2', type: 'color' },
      { key: 'c3', label: 'Color 3', type: 'color' }
    ],
    build: function (stage, p) {
      var H = SwishlyTemplates.helpers;
      H.clear(stage);
      stage.style.background = 'linear-gradient(180deg, ' + p.bg1 + ', ' + p.bg2 + ')';

      var threeHost = H.el('div', { style: { position: 'absolute', inset: 0 }});
      stage.appendChild(threeHost);
      var T = SwishlyThree.create(threeHost, {
        cameraZ: 5, fov: 45,
        envColors: [p.bg1, p.c2, p.bg2]
      });

      var lines = [p.l1, p.l2, p.l3];
      var colors = [p.c1, p.c2, p.c3];
      var meshes = lines.map(function (txt, i) {
        if (!txt) return null;
        var m = makeTextBlock(txt, new THREE.Color(colors[i]), 1.4);
        m.position.set(0, 1.6 - i * 1.6, -i * 0.5);
        T.scene.add(m);
        return m;
      }).filter(Boolean);

      // Floating shapes in background
      var bgShapes = new THREE.Group();
      for (var i = 0; i < 8; i++) {
        var geo;
        var pick = Math.floor(Math.random() * 3);
        if (pick === 0) geo = new THREE.IcosahedronGeometry(0.3, 0);
        else if (pick === 1) geo = new THREE.TorusGeometry(0.3, 0.08, 12, 32);
        else geo = new THREE.OctahedronGeometry(0.3, 0);
        var mat = SwishlyThree.metalMat({
          color: new THREE.Color(colors[i % colors.length]).getHex(),
          metalness: 0.9, roughness: 0.2
        });
        var s = new THREE.Mesh(geo, mat);
        s.position.set(
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 6,
          -2 - Math.random() * 4
        );
        s.userData.rs = (Math.random() - 0.5) * 0.02;
        bgShapes.add(s);
      }
      T.scene.add(bgShapes);

      var time = 0;
      T.start(function () {
        time += 0.012;
        bgShapes.children.forEach(function (s, i) {
          s.rotation.x = time + i;
          s.rotation.y = time * 0.7 + i;
          s.position.y += Math.sin(time + i) * 0.003;
        });
      });

      var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
      // Camera fly-through
      tl.fromTo(T.camera.position,
        { z: 12 }, { z: 5, duration: 4, ease: 'power3.out' }, 0);
      // Text reveals
      meshes.forEach(function (m, i) {
        tl.fromTo(m.position,
          { z: m.position.z - 6 },
          { z: m.position.z, duration: 1.2 }, i * 0.4);
        tl.fromTo(m.scale,
          { x: 0.3, y: 0.3, z: 0.3 },
          { x: 1, y: 1, z: 1, duration: 1.2, ease: 'back.out(1.5)' }, i * 0.4);
        // Subtle continuous rotation
        gsap.to(m.rotation, {
          y: 0.05, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut'
        });
      });
      // Camera tilt at end
      tl.to(T.camera.rotation, { z: 0.05, duration: 2, ease: 'sine.inOut' }, 5);

      stage._threeDispose = T.dispose;
      return { timeline: tl };
    }
  });
})();


/* ============================================================
   TEMPLATE 3: Liquid Mercury Text
   Iridescent metallic blob morphing with text overlay
   ============================================================ */
(function () {
  if (typeof THREE === 'undefined') return;
  SwishlyTemplates.register({
    id: 'liquid-mercury',
    name: '3D Liquid Mercury',
    category: 'graphics',
    tier: 'premium',
    duration: 8,
    defaults: {
      title: 'FLOW STATE',
      sub: 'Where ideas become real',
      bg: '#04040a',
      mercuryColor: '#c0c0d0'
    },
    schema: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'sub', label: 'Subtitle', type: 'text' },
      { key: 'bg', label: 'Background', type: 'color' },
      { key: 'mercuryColor', label: 'Mercury', type: 'color' }
    ],
    build: function (stage, p) {
      var H = SwishlyTemplates.helpers;
      H.clear(stage);
      stage.style.background = p.bg;

      var threeHost = H.el('div', { style: { position: 'absolute', inset: 0 }});
      stage.appendChild(threeHost);
      var T = SwishlyThree.create(threeHost, {
        cameraZ: 5, fov: 40,
        envColors: ['#1a1a2e', p.mercuryColor, '#000']
      });

      // Multiple morphing spheres with iridescent material
      var blobs = new THREE.Group();
      var blobMeshes = [];
      for (var i = 0; i < 5; i++) {
        var geo = new THREE.IcosahedronGeometry(1.0, 4);
        var mat = SwishlyThree.holoMat({
          color: new THREE.Color(p.mercuryColor).getHex()
        });
        var s = new THREE.Mesh(geo, mat);
        s.position.x = (i - 2) * 1.4;
        s.userData = {
          base: { x: s.position.x, y: 0 },
          phase: i * 1.2,
          baseGeo: geo
        };
        blobs.add(s);
        blobMeshes.push(s);
      }
      T.scene.add(blobs);

      // Text overlay
      var textWrap = H.el('div', { style: {
        position: 'absolute', left: 0, right: 0, bottom: '15%',
        textAlign: 'center', zIndex: 5, color: '#fff'
      }});
      var title = H.el('div', { class: 'lm-title', style: {
        fontFamily: "'Inter', sans-serif", fontWeight: 800,
        fontSize: (stage.clientWidth * 0.12) + 'px',
        letterSpacing: '-0.04em', lineHeight: 1,
        textShadow: '0 0 40px rgba(255,255,255,0.3)',
        textTransform: 'uppercase'
      }, text: p.title });
      var sub = H.el('div', { class: 'lm-sub', style: {
        marginTop: '14px',
        fontFamily: "'Space Grotesk', sans-serif",
        fontSize: (stage.clientWidth * 0.028) + 'px',
        color: 'rgba(255,255,255,0.7)'
      }, text: p.sub });
      textWrap.appendChild(title);
      textWrap.appendChild(sub);
      stage.appendChild(textWrap);

      var time = 0;
      T.start(function () {
        time += 0.015;
        blobMeshes.forEach(function (s, i) {
          // Vertex displacement for "liquid" feel via scale modulation
          var u = s.userData;
          s.position.y = Math.sin(time * 0.8 + u.phase) * 0.3;
          s.position.x = u.base.x + Math.cos(time * 0.6 + u.phase) * 0.15;
          var s1 = 1 + Math.sin(time * 1.2 + u.phase) * 0.15;
          var s2 = 1 + Math.cos(time * 0.9 + u.phase * 1.3) * 0.12;
          s.scale.set(s1, s2, s1);
          s.rotation.x = time * 0.4 + u.phase;
          s.rotation.y = time * 0.6 + u.phase;
        });
      });

      var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
      // Blobs swarm in
      blobMeshes.forEach(function (s, i) {
        tl.fromTo(s.scale,
          { x: 0, y: 0, z: 0 },
          { x: 1, y: 1, z: 1, duration: 1.2, ease: 'back.out(1.7)' }, i * 0.12);
      });
      tl.from(title, { yPercent: 80, opacity: 0, filter: 'blur(20px)', duration: 1.0 }, 0.8);
      tl.from(sub, { y: 20, opacity: 0, duration: 0.6 }, 1.2);

      stage._threeDispose = T.dispose;
      return { timeline: tl };
    }
  });
})();


/* ============================================================
   TEMPLATE 4: Glass Brand Showcase
   Floating glass card with brand text + camera orbit
   ============================================================ */
(function () {
  if (typeof THREE === 'undefined') return;
  SwishlyTemplates.register({
    id: 'glass-brand',
    name: '3D Glass Brand',
    category: 'logo',
    tier: 'premium',
    duration: 8,
    defaults: {
      brand: 'AURUM',
      tagline: 'Crafted to last',
      bg1: '#0a0717',
      bg2: '#3a1d6b',
      accent: '#fbbf24'
    },
    schema: [
      { key: 'brand', label: 'Brand', type: 'text' },
      { key: 'tagline', label: 'Tagline', type: 'text' },
      { key: 'bg1', label: 'BG 1', type: 'color' },
      { key: 'bg2', label: 'BG 2', type: 'color' },
      { key: 'accent', label: 'Accent', type: 'color' }
    ],
    build: function (stage, p) {
      var H = SwishlyTemplates.helpers;
      H.clear(stage);
      stage.style.background = 'linear-gradient(135deg, ' + p.bg1 + ', ' + p.bg2 + ')';

      var threeHost = H.el('div', { style: { position: 'absolute', inset: 0 }});
      stage.appendChild(threeHost);
      var T = SwishlyThree.create(threeHost, {
        cameraZ: 6, fov: 40,
        envColors: [p.bg1, p.accent, p.bg2]
      });

      // Glass card (rounded box approximation: scaled box)
      var cardGeo = new THREE.BoxGeometry(3.6, 5.2, 0.2);
      var card = new THREE.Mesh(cardGeo, SwishlyThree.glassMat({
        color: 0xffffff, transmission: 0.92, roughness: 0.05, thickness: 0.6
      }));
      T.scene.add(card);

      // Gold accent ring around it
      var ringGeo = new THREE.TorusGeometry(2.5, 0.04, 16, 64);
      var ring = new THREE.Mesh(ringGeo, SwishlyThree.glowMat({
        color: parseInt(p.accent.replace('#', '0x')),
        intensity: 1.8
      }));
      ring.position.z = 0.3;
      T.scene.add(ring);

      // Floating golden particles
      var dust = new THREE.Group();
      for (var i = 0; i < 50; i++) {
        var size = 0.015 + Math.random() * 0.025;
        var pgeo = new THREE.SphereGeometry(size, 6, 6);
        var pmat = SwishlyThree.glowMat({
          color: parseInt(p.accent.replace('#', '0x')),
          intensity: 2
        });
        var pt = new THREE.Mesh(pgeo, pmat);
        pt.position.set(
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 4
        );
        pt.userData.speed = 0.0005 + Math.random() * 0.002;
        dust.add(pt);
      }
      T.scene.add(dust);

      // HTML text overlay positioned over the glass card
      var textWrap = H.el('div', { style: {
        position: 'absolute', left: 0, right: 0, top: '50%',
        transform: 'translateY(-50%)',
        textAlign: 'center', zIndex: 5, color: '#fff', pointerEvents: 'none'
      }});
      var brand = H.el('div', { class: 'gb-brand', style: {
        fontFamily: "Georgia, serif", fontWeight: 700,
        fontSize: (stage.clientWidth * 0.12) + 'px',
        background: 'linear-gradient(180deg, #fff 0%, ' + p.accent + ' 100%)',
        WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
        letterSpacing: '0.02em', lineHeight: 1,
        fontStyle: 'italic'
      }, text: p.brand });
      var tag = H.el('div', { class: 'gb-tag', style: {
        marginTop: '20px',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (stage.clientWidth * 0.022) + 'px',
        letterSpacing: '0.4em',
        color: 'rgba(255,255,255,0.7)',
        textTransform: 'uppercase'
      }, text: p.tagline });
      textWrap.appendChild(brand);
      textWrap.appendChild(tag);
      stage.appendChild(textWrap);

      var time = 0;
      T.start(function () {
        time += 0.01;
        card.rotation.y = Math.sin(time * 0.5) * 0.15;
        card.position.y = Math.sin(time * 0.7) * 0.1;
        ring.rotation.z = time * 0.4;
        dust.children.forEach(function (pt, i) {
          pt.position.y += pt.userData.speed;
          if (pt.position.y > 4) pt.position.y = -4;
        });
      });

      var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
      tl.from(T.camera.position, { z: 12, duration: 2.5, ease: 'power3.out' });
      tl.from(card.scale, { x: 0, y: 0, z: 0, duration: 1.4, ease: 'back.out(1.6)' }, 0.5);
      tl.from(ring.scale, { x: 0, y: 0, z: 0, duration: 1, ease: 'expo.out' }, 1);
      tl.from(brand, { y: 30, opacity: 0, filter: 'blur(20px)', duration: 1.2 }, 1.4);
      tl.from(tag, { y: 16, opacity: 0, duration: 0.7 }, 2.0);

      stage._threeDispose = T.dispose;
      return { timeline: tl };
    }
  });
})();


/* ============================================================
   TEMPLATE 5: Particle Tunnel (cyberpunk hyperspace)
   ============================================================ */
(function () {
  if (typeof THREE === 'undefined') return;
  SwishlyTemplates.register({
    id: 'particle-tunnel',
    name: '3D Particle Tunnel',
    category: 'graphics',
    tier: 'premium',
    duration: 8,
    defaults: {
      title: 'WARP SPEED',
      sub: 'Stop scrolling.',
      bg: '#000000',
      c1: '#22d3ee',
      c2: '#a78bfa'
    },
    schema: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'sub', label: 'Subtitle', type: 'text' },
      { key: 'bg', label: 'Background', type: 'color' },
      { key: 'c1', label: 'Color 1', type: 'color' },
      { key: 'c2', label: 'Color 2', type: 'color' }
    ],
    build: function (stage, p) {
      var H = SwishlyTemplates.helpers;
      H.clear(stage);
      stage.style.background = p.bg;

      var threeHost = H.el('div', { style: { position: 'absolute', inset: 0 }});
      stage.appendChild(threeHost);
      var T = SwishlyThree.create(threeHost, {
        cameraZ: 5, fov: 60,
        envColors: [p.bg, p.c1, p.c2]
      });

      // Particle field — points along a cylinder
      var count = 800;
      var positions = new Float32Array(count * 3);
      var colors = new Float32Array(count * 3);
      var c1 = new THREE.Color(p.c1);
      var c2 = new THREE.Color(p.c2);
      for (var i = 0; i < count; i++) {
        var angle = Math.random() * Math.PI * 2;
        var radius = 1.5 + Math.random() * 4;
        positions[i * 3]     = Math.cos(angle) * radius;
        positions[i * 3 + 1] = Math.sin(angle) * radius;
        positions[i * 3 + 2] = -50 + Math.random() * 60;
        var col = Math.random() > 0.5 ? c1 : c2;
        colors[i * 3]     = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      var mat = new THREE.PointsMaterial({
        size: 0.08,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      var points = new THREE.Points(geo, mat);
      T.scene.add(points);

      // Glowing rings down the tunnel
      var rings = new THREE.Group();
      for (var r = 0; r < 8; r++) {
        var rgeo = new THREE.TorusGeometry(2.5, 0.03, 16, 64);
        var rmat = SwishlyThree.glowMat({
          color: r % 2 === 0 ? new THREE.Color(p.c1).getHex() : new THREE.Color(p.c2).getHex(),
          intensity: 1.5
        });
        var ring = new THREE.Mesh(rgeo, rmat);
        ring.position.z = -r * 6;
        rings.add(ring);
      }
      T.scene.add(rings);

      // Text overlay
      var textWrap = H.el('div', { style: {
        position: 'absolute', left: 0, right: 0, top: '50%',
        transform: 'translateY(-50%)',
        textAlign: 'center', zIndex: 5
      }});
      var title = H.el('div', { class: 'pt-title', style: {
        fontFamily: "'Inter', sans-serif", fontWeight: 900,
        fontSize: (stage.clientWidth * 0.16) + 'px',
        color: '#fff', letterSpacing: '-0.04em', lineHeight: 1,
        textShadow: '0 0 60px ' + p.c1 + 'aa, 0 0 120px ' + p.c2 + '88',
        textTransform: 'uppercase'
      }, text: p.title });
      var sub = H.el('div', { class: 'pt-sub', style: {
        marginTop: '18px',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (stage.clientWidth * 0.024) + 'px',
        letterSpacing: '0.36em',
        color: p.c1, textTransform: 'uppercase'
      }, text: p.sub });
      textWrap.appendChild(title);
      textWrap.appendChild(sub);
      stage.appendChild(textWrap);

      var time = 0;
      T.start(function () {
        time += 0.018;
        // Move points toward camera
        var pos = points.geometry.attributes.position.array;
        for (var i = 0; i < count; i++) {
          pos[i * 3 + 2] += 0.15;
          if (pos[i * 3 + 2] > 5) pos[i * 3 + 2] = -50;
        }
        points.geometry.attributes.position.needsUpdate = true;
        // Move rings forward
        rings.children.forEach(function (ring) {
          ring.position.z += 0.15;
          if (ring.position.z > 5) ring.position.z = -42;
          ring.rotation.z = time * 0.5;
        });
      });

      var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
      tl.from(title, {
        scale: 0.5, opacity: 0, filter: 'blur(40px)',
        duration: 1.4, ease: 'back.out(1.5)'
      });
      tl.from(sub, { y: 20, opacity: 0, duration: 0.7 }, 0.6);
      tl.to(title, { scale: 1.04, duration: 1.5, yoyo: true, repeat: -1, ease: 'sine.inOut' }, '+=0.5');

      stage._threeDispose = T.dispose;
      return { timeline: tl };
    }
  });
})();


/* ============================================================
   TEMPLATE 6: Floating 3D Shapes Composition
   Premium minimal — like Apple keynote intros
   ============================================================ */
(function () {
  if (typeof THREE === 'undefined') return;
  SwishlyTemplates.register({
    id: 'floating-shapes-3d',
    name: '3D Shapes Composition',
    category: 'graphics',
    tier: 'premium',
    duration: 9,
    defaults: {
      title: 'NEW THINKING',
      sub: 'Made for builders',
      bg1: '#0a0a14',
      bg2: '#1a0a3a',
      c1: '#a78bfa',
      c2: '#f472b6',
      c3: '#22d3ee'
    },
    schema: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'sub', label: 'Subtitle', type: 'text' },
      { key: 'bg1', label: 'BG 1', type: 'color' },
      { key: 'bg2', label: 'BG 2', type: 'color' },
      { key: 'c1', label: 'Color 1', type: 'color' },
      { key: 'c2', label: 'Color 2', type: 'color' },
      { key: 'c3', label: 'Color 3', type: 'color' }
    ],
    build: function (stage, p) {
      var H = SwishlyTemplates.helpers;
      H.clear(stage);
      stage.style.background = 'linear-gradient(180deg, ' + p.bg1 + ', ' + p.bg2 + ')';

      var threeHost = H.el('div', { style: { position: 'absolute', inset: 0 }});
      stage.appendChild(threeHost);
      var T = SwishlyThree.create(threeHost, {
        cameraZ: 7, fov: 40,
        envColors: [p.bg1, p.c1, p.bg2]
      });

      var colors = [p.c1, p.c2, p.c3];
      var shapes = new THREE.Group();
      var configs = [
        { type: 'torus', size: 1.0, pos: [-2.5, 1.5, 0] },
        { type: 'icosa', size: 1.2, pos: [2.5, 1.0, -1] },
        { type: 'box', size: 1.0, pos: [-1.5, -1.5, 1] },
        { type: 'octa', size: 0.9, pos: [2.0, -1.8, 0.5] },
        { type: 'cone', size: 1.1, pos: [0, 0.5, -2] }
      ];
      configs.forEach(function (cfg, i) {
        var geo;
        if (cfg.type === 'torus') geo = new THREE.TorusKnotGeometry(cfg.size * 0.6, cfg.size * 0.2, 100, 16);
        else if (cfg.type === 'icosa') geo = new THREE.IcosahedronGeometry(cfg.size, 0);
        else if (cfg.type === 'box') geo = new THREE.BoxGeometry(cfg.size, cfg.size, cfg.size);
        else if (cfg.type === 'octa') geo = new THREE.OctahedronGeometry(cfg.size, 0);
        else geo = new THREE.ConeGeometry(cfg.size * 0.8, cfg.size * 1.5, 8);
        var mat = SwishlyThree.metalMat({
          color: new THREE.Color(colors[i % 3]).getHex(),
          metalness: 0.6, roughness: 0.25
        });
        var s = new THREE.Mesh(geo, mat);
        s.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
        s.userData = { phase: i * 1.3, basePos: cfg.pos.slice() };
        shapes.add(s);
      });
      T.scene.add(shapes);

      // Text overlay
      var textWrap = H.el('div', { style: {
        position: 'absolute', left: 0, right: 0, bottom: '14%',
        textAlign: 'center', zIndex: 5
      }});
      var title = H.el('div', { class: 'fs3-title', style: {
        fontFamily: "'Inter', sans-serif", fontWeight: 800,
        fontSize: (stage.clientWidth * 0.11) + 'px',
        color: '#fff', letterSpacing: '-0.03em',
        lineHeight: 1, textTransform: 'uppercase',
        textShadow: '0 4px 30px rgba(0,0,0,0.5)'
      }, text: p.title });
      var sub = H.el('div', { class: 'fs3-sub', style: {
        marginTop: '14px',
        fontFamily: "'Space Grotesk', sans-serif",
        fontSize: (stage.clientWidth * 0.026) + 'px',
        color: 'rgba(255,255,255,0.7)'
      }, text: p.sub });
      textWrap.appendChild(title);
      textWrap.appendChild(sub);
      stage.appendChild(textWrap);

      var time = 0;
      T.start(function () {
        time += 0.012;
        shapes.children.forEach(function (s) {
          var u = s.userData;
          s.position.y = u.basePos[1] + Math.sin(time + u.phase) * 0.2;
          s.position.x = u.basePos[0] + Math.cos(time * 0.7 + u.phase) * 0.15;
          s.rotation.x = time * 0.4 + u.phase;
          s.rotation.y = time * 0.5 + u.phase;
        });
      });

      var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
      shapes.children.forEach(function (s, i) {
        tl.fromTo(s.scale,
          { x: 0, y: 0, z: 0 },
          { x: 1, y: 1, z: 1, duration: 1.2, ease: 'back.out(1.6)' }, i * 0.1);
      });
      tl.from(title, { y: 40, opacity: 0, filter: 'blur(20px)', duration: 1.0 }, 0.8);
      tl.from(sub, { y: 18, opacity: 0, duration: 0.6 }, 1.2);

      stage._threeDispose = T.dispose;
      return { timeline: tl };
    }
  });
})();


/* ============================================================
   TEMPLATE 7: 3D Logo on Glass Podium (Hormozi/luxury style)
   Spinning brand mark + reflective floor
   ============================================================ */
(function () {
  if (typeof THREE === 'undefined') return;
  SwishlyTemplates.register({
    id: 'luxury-podium',
    name: '3D Luxury Podium',
    category: 'logo',
    tier: 'premium',
    duration: 9,
    defaults: {
      brand: 'EMPIRE',
      tagline: 'Built different',
      bg1: '#000000',
      bg2: '#1a1208',
      gold: '#fbbf24',
      glow: '#a78bfa'
    },
    schema: [
      { key: 'brand', label: 'Brand', type: 'text' },
      { key: 'tagline', label: 'Tagline', type: 'text' },
      { key: 'bg1', label: 'BG 1', type: 'color' },
      { key: 'bg2', label: 'BG 2', type: 'color' },
      { key: 'gold', label: 'Gold accent', type: 'color' },
      { key: 'glow', label: 'Glow', type: 'color' }
    ],
    build: function (stage, p) {
      var H = SwishlyTemplates.helpers;
      H.clear(stage);
      stage.style.background = 'radial-gradient(ellipse at 50% 30%, ' + p.bg2 + ', ' + p.bg1 + ' 70%)';

      var threeHost = H.el('div', { style: { position: 'absolute', inset: 0 }});
      stage.appendChild(threeHost);
      var T = SwishlyThree.create(threeHost, {
        cameraZ: 6, fov: 40,
        envColors: [p.bg1, p.gold, p.bg2],
        keyLight: 1.5, exposure: 1.0
      });

      // Reflective black floor
      var floorGeo = new THREE.PlaneGeometry(20, 20);
      var floorMat = new THREE.MeshStandardMaterial({
        color: 0x0a0a0a, metalness: 1, roughness: 0.1, envMapIntensity: 0.8
      });
      var floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -2;
      T.scene.add(floor);

      // Gold logo cube
      var cubeGeo = new THREE.BoxGeometry(1.8, 1.8, 1.8);
      var cube = new THREE.Mesh(cubeGeo, SwishlyThree.metalMat({
        color: parseInt(p.gold.replace('#', '0x')),
        metalness: 1, roughness: 0.05, envMapIntensity: 2
      }));
      cube.position.y = 0.2;
      T.scene.add(cube);

      // Glowing ring base
      var ringGeo = new THREE.TorusGeometry(2, 0.04, 16, 64);
      var ring = new THREE.Mesh(ringGeo, SwishlyThree.glowMat({
        color: parseInt(p.glow.replace('#', '0x')),
        intensity: 2.5
      }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -1.95;
      T.scene.add(ring);

      // Spotlight effect (vertical beam)
      var spotGeo = new THREE.CylinderGeometry(0.5, 2.5, 8, 16, 1, true);
      var spotMat = new THREE.MeshBasicMaterial({
        color: parseInt(p.glow.replace('#', '0x')),
        transparent: true, opacity: 0.08,
        side: THREE.DoubleSide, depthWrite: false
      });
      var spot = new THREE.Mesh(spotGeo, spotMat);
      spot.position.y = 2;
      T.scene.add(spot);

      // Text overlay below
      var textWrap = H.el('div', { style: {
        position: 'absolute', left: 0, right: 0, bottom: '14%',
        textAlign: 'center', zIndex: 5
      }});
      var brand = H.el('div', { class: 'lp-brand', style: {
        fontFamily: "Georgia, serif", fontWeight: 700,
        fontSize: (stage.clientWidth * 0.13) + 'px',
        background: 'linear-gradient(180deg, #fff 30%, ' + p.gold + ' 100%)',
        WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
        letterSpacing: '0.04em', lineHeight: 1
      }, text: p.brand });
      var tag = H.el('div', { class: 'lp-tag', style: {
        marginTop: '16px',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (stage.clientWidth * 0.022) + 'px',
        letterSpacing: '0.45em',
        color: 'rgba(255,255,255,0.6)',
        textTransform: 'uppercase'
      }, text: p.tagline });
      textWrap.appendChild(brand);
      textWrap.appendChild(tag);
      stage.appendChild(textWrap);

      var time = 0;
      T.start(function () {
        time += 0.01;
        cube.rotation.y = time * 0.6;
        cube.rotation.x = Math.sin(time * 0.4) * 0.1;
        cube.position.y = 0.2 + Math.sin(time) * 0.08;
        ring.rotation.z = time * 0.3;
      });

      var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
      tl.from(T.camera.position, { z: 12, duration: 2.8, ease: 'power3.out' });
      tl.from(cube.scale, { x: 0, y: 0, z: 0, duration: 1.5, ease: 'back.out(1.7)' }, 0.6);
      tl.from(ring.scale, { x: 0, z: 0, duration: 1, ease: 'expo.out' }, 1);
      tl.from(spot.material, { opacity: 0, duration: 1.5 }, 1.2);
      tl.from(brand, { y: 40, opacity: 0, filter: 'blur(20px)', duration: 1.4 }, 1.6);
      tl.from(tag, { y: 16, opacity: 0, duration: 0.8 }, 2.3);

      stage._threeDispose = T.dispose;
      return { timeline: tl };
    }
  });
})();


/* ============================================================
   TEMPLATE 8: Holographic 3D Sphere (organic/jellyfish-ish)
   Iridescent translucent sphere — tech/dreamy aesthetic
   ============================================================ */
(function () {
  if (typeof THREE === 'undefined') return;
  SwishlyTemplates.register({
    id: 'holo-sphere',
    name: '3D Holo Sphere',
    category: 'graphics',
    tier: 'premium',
    duration: 8,
    defaults: {
      title: 'BUILD THE FUTURE',
      sub: 'It starts with one idea',
      bg: '#000000',
      sphereColor: '#a78bfa',
      glowColor: '#22d3ee'
    },
    schema: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'sub', label: 'Subtitle', type: 'text' },
      { key: 'bg', label: 'Background', type: 'color' },
      { key: 'sphereColor', label: 'Sphere', type: 'color' },
      { key: 'glowColor', label: 'Glow', type: 'color' }
    ],
    build: function (stage, p) {
      var H = SwishlyTemplates.helpers;
      H.clear(stage);
      stage.style.background = 'radial-gradient(ellipse at 50% 50%, #0a0a1a, ' + p.bg + ' 70%)';

      var threeHost = H.el('div', { style: { position: 'absolute', inset: 0 }});
      stage.appendChild(threeHost);
      var T = SwishlyThree.create(threeHost, {
        cameraZ: 6, fov: 40,
        envColors: [p.bg, p.sphereColor, p.glowColor]
      });

      // Main holographic sphere
      var sphereGeo = new THREE.IcosahedronGeometry(1.8, 4);
      var sphere = new THREE.Mesh(sphereGeo, SwishlyThree.holoMat({
        color: parseInt(p.sphereColor.replace('#', '0x'))
      }));
      T.scene.add(sphere);

      // Inner glowing core
      var coreGeo = new THREE.SphereGeometry(0.5, 32, 32);
      var core = new THREE.Mesh(coreGeo, SwishlyThree.glowMat({
        color: parseInt(p.glowColor.replace('#', '0x')),
        intensity: 3
      }));
      T.scene.add(core);

      // Wireframe outer shell
      var wireGeo = new THREE.IcosahedronGeometry(2.4, 1);
      var wireMat = new THREE.MeshBasicMaterial({
        color: parseInt(p.glowColor.replace('#', '0x')),
        wireframe: true, transparent: true, opacity: 0.3
      });
      var wire = new THREE.Mesh(wireGeo, wireMat);
      T.scene.add(wire);

      // Orbiting particles
      var orbits = new THREE.Group();
      var orbitMeshes = [];
      for (var i = 0; i < 20; i++) {
        var pgeo = new THREE.SphereGeometry(0.04, 8, 8);
        var pmat = SwishlyThree.glowMat({
          color: i % 2 === 0
            ? parseInt(p.glowColor.replace('#', '0x'))
            : parseInt(p.sphereColor.replace('#', '0x')),
          intensity: 2
        });
        var pt = new THREE.Mesh(pgeo, pmat);
        pt.userData = {
          radius: 2.8 + Math.random() * 0.6,
          phase: Math.random() * Math.PI * 2,
          speed: 0.005 + Math.random() * 0.01,
          tilt: Math.random() * Math.PI
        };
        orbits.add(pt);
        orbitMeshes.push(pt);
      }
      T.scene.add(orbits);

      // Text overlay
      var textWrap = H.el('div', { style: {
        position: 'absolute', left: 0, right: 0, bottom: '14%',
        textAlign: 'center', zIndex: 5
      }});
      var title = H.el('div', { class: 'hs-title', style: {
        fontFamily: "'Inter', sans-serif", fontWeight: 800,
        fontSize: (stage.clientWidth * 0.1) + 'px',
        color: '#fff', letterSpacing: '-0.03em', lineHeight: 1,
        textTransform: 'uppercase',
        textShadow: '0 0 40px ' + p.glowColor + 'aa'
      }, text: p.title });
      var sub = H.el('div', { class: 'hs-sub', style: {
        marginTop: '14px',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (stage.clientWidth * 0.022) + 'px',
        letterSpacing: '0.32em',
        color: p.glowColor, textTransform: 'uppercase'
      }, text: p.sub });
      textWrap.appendChild(title);
      textWrap.appendChild(sub);
      stage.appendChild(textWrap);

      var time = 0;
      T.start(function () {
        time += 0.012;
        sphere.rotation.x = time * 0.3;
        sphere.rotation.y = time * 0.5;
        wire.rotation.x = -time * 0.2;
        wire.rotation.y = -time * 0.3;
        core.scale.setScalar(1 + Math.sin(time * 2) * 0.15);
        orbitMeshes.forEach(function (pt) {
          var u = pt.userData;
          u.phase += u.speed;
          pt.position.x = Math.cos(u.phase) * u.radius;
          pt.position.y = Math.sin(u.phase) * u.radius * Math.cos(u.tilt);
          pt.position.z = Math.sin(u.phase) * u.radius * Math.sin(u.tilt);
        });
      });

      var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
      tl.from(sphere.scale, { x: 0, y: 0, z: 0, duration: 1.6, ease: 'back.out(1.5)' });
      tl.from(wire.scale, { x: 0, y: 0, z: 0, duration: 1.4, ease: 'expo.out' }, 0.3);
      tl.from(core.scale, { x: 0, y: 0, z: 0, duration: 1, ease: 'back.out(1.7)' }, 0.5);
      tl.from(title, { y: 30, opacity: 0, filter: 'blur(20px)', duration: 1.2 }, 1.0);
      tl.from(sub, { y: 16, opacity: 0, duration: 0.7 }, 1.5);

      stage._threeDispose = T.dispose;
      return { timeline: tl };
    }
  });
})();
