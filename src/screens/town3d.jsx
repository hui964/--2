// 3D Town homepage — Three.js isometric scene with controllable girl character
// Layout matches the requested reference image: panda fountain center, river,
// rainbow neighborhood NW, magic book house NE, cloud comfort station E,
// rainbow message booth SE, music forest S, memory book SW. Cherry trees scattered.

function Town3D({ t, onGoto, allowed, childName, profile }) {
  const mountRef = React.useRef(null);
  const stateRef = React.useRef({});
  const [nearby, setNearby] = React.useState(null); // {id, label}

  React.useEffect(() => {
    const THREE = window.THREE;
    if (!THREE) return;
    const mount = mountRef.current;
    if (!mount) return;

    const W = () => mount.clientWidth || window.innerWidth;
    const H = () => mount.clientHeight || window.innerHeight;

    // ────── Scene / camera / renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#cfe9ff');
    scene.fog = new THREE.Fog('#dfeeff', 60, 160);

    const camera = new THREE.PerspectiveCamera(38, W() / H(), 0.1, 400);
    const camOffset = new THREE.Vector3(0, 22, 22);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W(), H());
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, { display:'block', cursor:'grab' });

    // ────── Lights
    scene.add(new THREE.HemisphereLight(0xfff5d8, 0xa7d96b, 0.95));
    const sun = new THREE.DirectionalLight(0xffffff, 1.05);
    sun.position.set(40, 60, 30);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left:-70, right:70, top:70, bottom:-70, near:1, far:200 });
    scene.add(sun);

    // ────── Helpers
    const mat = (color) => new THREE.MeshLambertMaterial({ color });

    const box = (w,h,d,color,y=0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat(color));
      m.position.y = y; m.castShadow = true; m.receiveShadow = true; return m;
    };
    const cyl = (rt,rb,h,color,y=0,seg=12) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg), mat(color));
      m.position.y = y; m.castShadow = true; return m;
    };
    const sph = (r,color,y=0,seg=14) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r,seg,seg), mat(color));
      m.position.y = y; m.castShadow = true; return m;
    };
    const cone = (r,h,color,y=0,seg=10) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r,h,seg), mat(color));
      m.position.y = y; m.castShadow = true; return m;
    };

    // ────── Ground (rolling green disc)
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(80, 96),
      new THREE.MeshLambertMaterial({ color: 0xa9dd76 })
    );
    ground.rotation.x = -Math.PI/2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Stone/sand path discs (plazas)
    const plaza = new THREE.Mesh(
      new THREE.CircleGeometry(18, 48),
      new THREE.MeshLambertMaterial({ color: 0xe8d6a4 })
    );
    plaza.rotation.x = -Math.PI/2;
    plaza.position.y = 0.01;
    plaza.position.z = -8;
    plaza.receiveShadow = true;
    scene.add(plaza);

    // ────── River (a curved blue strip across middle)
    const riverGeom = new THREE.PlaneGeometry(160, 12, 32, 1);
    const pos = riverGeom.attributes.position;
    for (let i=0;i<pos.count;i++) {
      const x = pos.getX(i);
      pos.setY(i, Math.sin(x*0.05)*2);
    }
    pos.needsUpdate = true;
    const river = new THREE.Mesh(riverGeom, new THREE.MeshLambertMaterial({ color: 0x6cc4e6, transparent:true, opacity:0.92 }));
    river.rotation.x = -Math.PI/2;
    river.position.y = 0.05;
    river.position.z = 14;
    scene.add(river);

    // River bank rocks
    for (let i=-7;i<=7;i++) {
      for (const sign of [-1, 1]) {
        const rock = sph(0.6 + Math.random()*0.4, 0xb8b3a2, 0.3);
        rock.position.set(i*4 + (Math.random()-0.5)*2, 0.3, 14 + sign*(6 + Math.random()*0.4));
        rock.scale.set(1, 0.5, 1);
        scene.add(rock);
      }
    }

    // ────── Cherry tree factory
    const cherryColors = [0xfdc0d6, 0xffa8c0, 0xfecfdf];
    function makeCherryTree() {
      const g = new THREE.Group();
      const trunk = cyl(0.18, 0.28, 1.6, 0x8b5a3c, 0.8);
      g.add(trunk);
      for (let i=0;i<3;i++) {
        const blob = sph(0.9 + Math.random()*0.4, cherryColors[i % cherryColors.length], 2 + Math.random()*0.3, 12);
        blob.position.x = (Math.random()-0.5)*0.7;
        blob.position.z = (Math.random()-0.5)*0.7;
        g.add(blob);
      }
      return g;
    }
    function makePineTree() {
      const g = new THREE.Group();
      g.add(cyl(0.18, 0.28, 1.2, 0x6b4423, 0.6));
      const c1 = cone(1.0, 1.6, 0x3f8a4a, 1.6); c1.castShadow = true; g.add(c1);
      const c2 = cone(0.75, 1.3, 0x4ea05a, 2.6); c2.castShadow = true; g.add(c2);
      const c3 = cone(0.5, 1.0, 0x5aaf64, 3.4); c3.castShadow = true; g.add(c3);
      return g;
    }

    // Scatter trees on ground edge — avoid plaza area
    const trees = [];
    function scatterTrees(count, kind='cherry') {
      for (let i=0;i<count;i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = 22 + Math.random() * 38;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r - 4;
        // skip if too close to river band
        if (Math.abs(z - 14) < 8) continue;
        const t = kind === 'cherry' ? makeCherryTree() : makePineTree();
        const s = 0.7 + Math.random() * 0.5;
        t.scale.set(s, s, s);
        t.position.set(x, 0, z);
        t.rotation.y = Math.random() * Math.PI * 2;
        scene.add(t);
        trees.push(t);
      }
    }
    scatterTrees(40, 'cherry');
    scatterTrees(18, 'pine');

    // Mountains in background
    const mtnGeo = new THREE.ConeGeometry(20, 14, 6);
    for (let i=0;i<7;i++) {
      const m = new THREE.Mesh(mtnGeo, new THREE.MeshLambertMaterial({ color: 0x8ab1cf, transparent:true, opacity:0.7 }));
      const ang = -Math.PI + i*0.5;
      m.position.set(Math.cos(ang)*65, 6, Math.sin(ang)*65 - 30);
      m.scale.set(0.8 + Math.random()*0.6, 0.8 + Math.random()*0.6, 0.8 + Math.random()*0.6);
      scene.add(m);
    }

    // ────── Buildings
    const interactives = [];

    function addInteractive(group, id, labelZh, labelEn, color) {
      group.userData = { id, label: t.lang==='zh' ? labelZh : labelEn, color };
      group.traverse(o => { if (o.isMesh) { o.userData.parent = group; } });
      scene.add(group);
      interactives.push(group);
      return group;
    }

    // House factory — kawaii cottage with peaked roof
    function makeHouse({ wall='#fefbf2', roof='#ff8a9e', accent='#8fc6e4', w=3.2, h=2.6, d=3.2, label='' }) {
      const g = new THREE.Group();
      const walls = box(w, h, d, new THREE.Color(wall).getHex(), h/2);
      g.add(walls);
      const rf = cone(Math.max(w,d)*0.78, h*0.95, new THREE.Color(roof).getHex(), h + h*0.4, 4);
      rf.rotation.y = Math.PI/4;
      g.add(rf);
      // door
      const door = box(w*0.32, h*0.55, 0.1, 0x7a4a26, h*0.28);
      door.position.z = d/2 + 0.05;
      g.add(door);
      // door knob
      const knob = sph(0.06, 0xffd24d, h*0.3);
      knob.position.set(w*0.1, h*0.3, d/2 + 0.12);
      g.add(knob);
      // windows
      for (const sx of [-1, 1]) {
        const win = box(0.6, 0.6, 0.06, new THREE.Color(accent).getHex(), h*0.7);
        win.position.set(sx * (w*0.32), h*0.7, d/2 + 0.04);
        g.add(win);
        const frame = box(0.66, 0.06, 0.05, 0x3a2818, h*0.7);
        frame.position.set(sx * (w*0.32), h*0.7, d/2 + 0.05);
        g.add(frame);
        const frameV = box(0.06, 0.66, 0.05, 0x3a2818, h*0.7);
        frameV.position.set(sx * (w*0.32), h*0.7, d/2 + 0.05);
        g.add(frameV);
      }
      // chimney
      const chim = box(0.3, 0.55, 0.3, 0xc66b4a, h*1.15);
      chim.position.set(w*0.3, h*1.15, -d*0.15);
      g.add(chim);
      return g;
    }

    // 1) 彩虹邻居街 — cluster of 3 colorful houses with billboard
    const neighborhood = new THREE.Group();
    const palette = [
      { wall:'#e9d8ff', roof:'#9d7ad9', accent:'#ffd24d' },
      { wall:'#ffeed8', roof:'#7fc97a', accent:'#ff8aa8' },
      { wall:'#d8eaff', roof:'#ff8aa8', accent:'#7fc97a' },
    ];
    palette.forEach((c, i) => {
      const h = makeHouse(c);
      h.position.set((i-1) * 3.6, 0, 0);
      h.rotation.y = (i-1) * -0.15;
      neighborhood.add(h);
    });
    // Billboard sign
    {
      const post = cyl(0.08, 0.08, 3.2, 0x8b5a3c, 1.6);
      post.position.set(0, 1.6, 4);
      neighborhood.add(post);
      const board = box(4, 1.0, 0.18, 0xfe8aa8, 3.0);
      board.position.set(0, 3.0, 4);
      neighborhood.add(board);
    }
    neighborhood.position.set(-14, 0, -16);
    addInteractive(neighborhood, 'recognition', '彩虹邻居街', 'Rainbow Street', '#ff8aa8');

    // 2) 心情魔法书屋 — purple gothic house with floating book (locked)
    const bookHouse = new THREE.Group();
    {
      const main = makeHouse({ wall:'#e6d4f7', roof:'#7e57c2', accent:'#ffd24d', w:3.6, h:3.2, d:3.6 });
      bookHouse.add(main);
      // tower
      const tower = cyl(0.7, 0.7, 3.2, 0xa885d8, 1.6);
      tower.position.set(-2.0, 1.6, 0);
      bookHouse.add(tower);
      const towerTop = cone(0.85, 1.2, 0x6a3eb3, 3.8, 12);
      towerTop.position.set(-2.0, 3.8, 0);
      bookHouse.add(towerTop);
      // floating book
      const book = new THREE.Group();
      const cover = box(1.6, 0.18, 1.2, 0x4a2a8a, 0);
      book.add(cover);
      const pages = box(1.5, 0.16, 1.1, 0xfefdf0, 0.02);
      book.add(pages);
      book.position.set(0, 4.5, 1.5);
      book.rotation.x = -0.3;
      bookHouse.add(book);
      bookHouse.userData.bookAnim = book;
    }
    bookHouse.position.set(16, 0, -18);
    bookHouse.rotation.y = -0.3;
    addInteractive(bookHouse, 'magic_book', '心情魔法书屋', 'Magic Book House', '#7e57c2');

    // 3) 云朵暖心站 — pavilion with cloud-shaped roof + balloons
    const cloudStation = new THREE.Group();
    {
      const platform = cyl(2.6, 2.6, 0.4, 0xe0c89c, 0.2, 16);
      cloudStation.add(platform);
      for (const ang of [0, Math.PI/2, Math.PI, Math.PI*1.5]) {
        const c = cyl(0.12, 0.12, 2.4, 0xfff3d8, 1.4);
        c.position.set(Math.cos(ang)*2.0, 1.4, Math.sin(ang)*2.0);
        cloudStation.add(c);
      }
      // cloud roof
      for (let i=0;i<5;i++) {
        const c = sph(1.1, 0xffffff, 3.0);
        c.position.set((i-2)*0.9, 3.0 + (i%2?-0.1:0.1), 0);
        cloudStation.add(c);
      }
      // balloons
      const balloonColors = [0xff8aa8, 0xffe08a, 0x88c4f0, 0xb88af0, 0x88e0b8];
      balloonColors.forEach((c, i) => {
        const b = sph(0.45, c, 4.6 + i*0.15);
        b.position.set(-1.6 + i*0.7, 4.6 + (i%2?0.3:0), 1.4);
        cloudStation.add(b);
        const string = cyl(0.02, 0.02, 1.5, 0xcccccc, b.position.y - 0.85);
        string.position.x = b.position.x; string.position.z = b.position.z;
        cloudStation.add(string);
      });
      // cute cloud face above
      const face = sph(0.8, 0xffffff, 5.4);
      face.position.set(0, 5.4, -0.5);
      cloudStation.add(face);
    }
    cloudStation.position.set(20, 0, 3);
    addInteractive(cloudStation, 'regulation', '云朵暖心站', 'Cloud Comfort', '#88c4f0');

    // 4) 彩虹留言亭 — rainbow archway over a small stage
    const mailbooth = new THREE.Group();
    {
      const stage = box(3.5, 0.3, 2.5, 0xe0c89c, 0.15);
      mailbooth.add(stage);
      // rainbow arch via tori segments
      const rcols = [0xff6f6f, 0xffae5a, 0xffe26b, 0x6fcf6a, 0x6fc6e6, 0x9d7ad9];
      rcols.forEach((c, i) => {
        const torus = new THREE.Mesh(
          new THREE.TorusGeometry(2.2 + i*0.18, 0.12, 8, 24, Math.PI),
          mat(c)
        );
        torus.rotation.z = 0;
        torus.position.y = 0.3;
        torus.castShadow = true;
        mailbooth.add(torus);
      });
      // letterbox
      const mb = box(0.9, 1.2, 0.7, 0xff6f6f, 0.75);
      mb.position.set(0, 0.75, 0);
      mailbooth.add(mb);
      const slot = box(0.5, 0.1, 0.06, 0x2a1a0a, 1.2);
      slot.position.set(0, 1.2, 0.36);
      mailbooth.add(slot);
    }
    mailbooth.position.set(22, 0, 22);
    addInteractive(mailbooth, 'diary', '彩虹留言亭', 'Rainbow Mailbox', '#ff8aa8');

    // 5) 星光音乐森林 — wooden circular stage with mic + lanterns + pine trees ring
    const musicForest = new THREE.Group();
    {
      const stage = cyl(2.8, 3.0, 0.5, 0xd9a26a, 0.25, 24);
      musicForest.add(stage);
      // mic stand
      const stand = cyl(0.05, 0.05, 1.4, 0x333333, 0.95);
      musicForest.add(stand);
      const mic = sph(0.16, 0x222222, 1.7);
      musicForest.add(mic);
      // lantern ring
      for (let i=0;i<8;i++) {
        const ang = (i/8) * Math.PI * 2;
        const pole = cyl(0.06, 0.06, 1.6, 0x6a4326, 0.8);
        pole.position.set(Math.cos(ang)*2.6, 0.8, Math.sin(ang)*2.6);
        musicForest.add(pole);
        const lantern = sph(0.22, 0xffe08a, 1.7);
        lantern.position.set(Math.cos(ang)*2.6, 1.7, Math.sin(ang)*2.6);
        musicForest.add(lantern);
      }
      // pines around the back
      for (let i=0;i<6;i++) {
        const p = makePineTree();
        p.scale.set(0.9, 0.9, 0.9);
        const ang = -Math.PI/2 + (i/5)*Math.PI;
        p.position.set(Math.cos(ang)*4.5, 0, Math.sin(ang)*4.5);
        musicForest.add(p);
      }
    }
    musicForest.position.set(0, 0, 28);
    addInteractive(musicForest, 'empathy', '星光音乐森林', 'Starlight Forest', '#3f8a4a');

    // 6) 彩虹心情纪念册 — big open book on platform
    const memBook = new THREE.Group();
    {
      const platform = cyl(2.4, 2.4, 0.4, 0xd5b890, 0.2, 16);
      memBook.add(platform);
      // open book — two tilted page boxes
      const lp = box(1.4, 0.08, 1.0, 0xfffaf0, 0.5);
      lp.position.set(-0.72, 0.6, 0);
      lp.rotation.z = 0.18;
      memBook.add(lp);
      const rp = box(1.4, 0.08, 1.0, 0xfffaf0, 0.5);
      rp.position.set(0.72, 0.6, 0);
      rp.rotation.z = -0.18;
      memBook.add(rp);
      // pink hearts on pages
      for (const x of [-0.6, 0.6]) {
        const heart = sph(0.16, 0xff8aa8, 0.74);
        heart.position.set(x, 0.74, 0);
        memBook.add(heart);
      }
      // mini star above
      const star = sph(0.3, 0xffe08a, 2.6);
      star.position.set(0, 2.6, 0);
      memBook.add(star);
    }
    memBook.position.set(-20, 0, 22);
    addInteractive(memBook, 'report', '彩虹心情纪念册', 'Memory Book', '#ffd24d');

    // ────── Fountain + panda statue (center, no nav)
    const fountain = new THREE.Group();
    {
      const base = cyl(2.0, 2.2, 0.4, 0xb8a48a, 0.2, 24);
      fountain.add(base);
      const water = cyl(1.7, 1.7, 0.2, 0x88c4f0, 0.4, 24);
      fountain.add(water);
      const pole = cyl(0.2, 0.2, 1.2, 0x9c9c9c, 1.0);
      fountain.add(pole);
      const top = cyl(0.6, 0.7, 0.25, 0x9c9c9c, 1.7, 16);
      fountain.add(top);
      // water spout
      for (let i=0;i<6;i++) {
        const ang = i/6*Math.PI*2;
        const drop = sph(0.1, 0xb8e0f0, 2.0);
        drop.position.set(Math.cos(ang)*0.4, 2.0, Math.sin(ang)*0.4);
        fountain.add(drop);
      }
    }
    fountain.position.set(0, 0, -8);
    scene.add(fountain);

    // Panda
    const panda = new THREE.Group();
    {
      const body = sph(0.6, 0xffffff, 0.6);
      panda.add(body);
      const head = sph(0.55, 0xffffff, 1.2);
      panda.add(head);
      for (const sx of [-0.35, 0.35]) {
        const ear = sph(0.18, 0x222222, 1.65);
        ear.position.set(sx, 1.65, 0);
        panda.add(ear);
        const eye = sph(0.13, 0x222222, 1.25);
        eye.position.set(sx*0.45, 1.25, 0.4);
        panda.add(eye);
      }
      // arms / legs
      for (const sx of [-0.4, 0.4]) {
        const arm = sph(0.18, 0x222222, 0.6);
        arm.position.set(sx, 0.6, 0); arm.scale.set(1, 1.5, 1);
        panda.add(arm);
        const leg = sph(0.2, 0x222222, 0.2);
        leg.position.set(sx*0.55, 0.2, 0);
        panda.add(leg);
      }
      // top hat
      const hat = cyl(0.35, 0.35, 0.4, 0x222222, 2.0, 16);
      panda.add(hat);
      const brim = cyl(0.5, 0.5, 0.06, 0x222222, 1.8, 16);
      panda.add(brim);
    }
    panda.position.set(0.2, 0, -8);
    panda.position.y = 0.5;
    scene.add(panda);

    // ────── Girl character
    const girl = new THREE.Group();
    {
      // dress
      const dress = cone(0.42, 0.95, 0xff6fa3, 0.5, 14);
      dress.castShadow = true;
      girl.add(dress);
      // body / torso
      const torso = cyl(0.18, 0.22, 0.35, 0xffe1cf, 1.05);
      girl.add(torso);
      // head
      const head = sph(0.28, 0xffe1cf, 1.45);
      girl.add(head);
      // hair back
      const hairBack = sph(0.31, 0x6a3a1f, 1.45);
      hairBack.scale.set(1, 1.1, 0.9);
      hairBack.position.z = -0.05;
      girl.add(hairBack);
      // bangs (small slab front)
      const bangs = sph(0.28, 0x6a3a1f, 1.55);
      bangs.scale.set(1, 0.4, 1);
      bangs.position.z = 0.05;
      girl.add(bangs);
      // pigtails
      const leftPig = new THREE.Group();
      const lp1 = sph(0.12, 0x6a3a1f, 0); lp1.position.y = 0; leftPig.add(lp1);
      const lp2 = sph(0.10, 0x6a3a1f, -0.16); leftPig.add(lp2);
      const lpBow = sph(0.09, 0xffd24d, 0.04);
      lpBow.scale.set(1.4, 0.8, 0.6);
      leftPig.add(lpBow);
      leftPig.position.set(-0.32, 1.5, 0);
      girl.add(leftPig);
      const rightPig = leftPig.clone();
      rightPig.position.x = 0.32;
      girl.add(rightPig);
      // eyes
      for (const sx of [-0.10, 0.10]) {
        const eye = sph(0.04, 0x2a1a0a, 1.43);
        eye.position.set(sx, 1.43, 0.26);
        girl.add(eye);
      }
      // mouth
      const mouth = sph(0.04, 0xff6f8b, 1.35);
      mouth.position.set(0, 1.35, 0.26);
      mouth.scale.set(1.4, 0.6, 0.4);
      girl.add(mouth);
      // arms (we'll animate swing)
      const leftArm = sph(0.10, 0xffe1cf, 0);
      leftArm.position.set(-0.40, 1.05, 0);
      leftArm.scale.set(1, 1.6, 1);
      girl.add(leftArm);
      const rightArm = sph(0.10, 0xffe1cf, 0);
      rightArm.position.set(0.40, 1.05, 0);
      rightArm.scale.set(1, 1.6, 1);
      girl.add(rightArm);
      girl.userData.leftArm = leftArm;
      girl.userData.rightArm = rightArm;
      // name tag (Sprite)
      if (childName) {
        const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
        const cx = cv.getContext('2d');
        cx.fillStyle = 'rgba(255,255,255,0.95)';
        cx.beginPath();
        const r = 14, ww = 256, hh = 64;
        cx.moveTo(r, 4); cx.lineTo(ww-r, 4); cx.quadraticCurveTo(ww-4, 4, ww-4, r);
        cx.lineTo(ww-4, hh-r); cx.quadraticCurveTo(ww-4, hh-4, ww-r, hh-4);
        cx.lineTo(r, hh-4); cx.quadraticCurveTo(4, hh-4, 4, hh-r);
        cx.lineTo(4, r); cx.quadraticCurveTo(4, 4, r, 4);
        cx.fill();
        cx.strokeStyle = '#3a2818'; cx.lineWidth = 4; cx.stroke();
        cx.fillStyle = '#3a2818';
        cx.font = '700 28px "PingFang SC", "Microsoft YaHei", sans-serif';
        cx.textAlign = 'center'; cx.textBaseline = 'middle';
        cx.fillText(childName, ww/2, hh/2 + 2);
        const tex = new THREE.CanvasTexture(cv);
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
        sprite.scale.set(2.0, 0.5, 1);
        sprite.position.set(0, 2.3, 0);
        girl.add(sprite);
      }
    }
    girl.position.set(0, 0, 5);
    scene.add(girl);

    // ────── Camera follow
    function updateCamera() {
      const target = girl.position.clone();
      const desired = target.clone().add(camOffset);
      camera.position.lerp(desired, 0.15);
      camera.lookAt(target.x, target.y + 0.5, target.z);
    }
    updateCamera();

    // ────── Keys
    const keys = {};
    const onKey = (down) => (e) => {
      keys[e.key.toLowerCase()] = down;
      if (down && e.key === 'Enter' && stateRef.current.nearby) {
        const id = stateRef.current.nearby.id;
        if (id !== 'magic_book' && (!allowed || allowed.includes(id))) {
          onGoto && onGoto(id);
        }
      }
    };
    const kd = onKey(true), ku = onKey(false);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    // ────── Mouse click — raycaster
    const ray = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const onClick = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(mouse, camera);
      const hits = ray.intersectObjects(interactives, true);
      if (hits.length) {
        const top = hits[0].object;
        let cur = top;
        while (cur && !cur.userData?.id) cur = cur.parent;
        if (cur && cur.userData?.id) {
          const id = cur.userData.id;
          if (id !== 'magic_book' && (!allowed || allowed.includes(id))) {
            onGoto && onGoto(id);
          }
        }
      }
    };
    renderer.domElement.addEventListener('click', onClick);

    // hover cursor
    const onMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(mouse, camera);
      const hits = ray.intersectObjects(interactives, true);
      renderer.domElement.style.cursor = hits.length ? 'pointer' : 'default';
    };
    renderer.domElement.addEventListener('mousemove', onMove);

    // ────── Resize
    const onResize = () => {
      renderer.setSize(W(), H());
      camera.aspect = W() / H();
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    // ────── Animation loop
    let frameId;
    let t0 = performance.now();
    function tick() {
      const now = performance.now();
      const dt = Math.min(0.05, (now - t0) / 1000);
      t0 = now;

      // Movement input — WASD or arrows
      const right = (keys['d']||keys['arrowright']) ? 1 : 0;
      const left  = (keys['a']||keys['arrowleft'])  ? 1 : 0;
      const fwd   = (keys['w']||keys['arrowup'])    ? 1 : 0;
      const back  = (keys['s']||keys['arrowdown'])  ? 1 : 0;
      const dx = right - left;
      const dz = back - fwd;
      const speed = 7.5;
      const moving = dx || dz;

      if (moving) {
        const len = Math.hypot(dx, dz) || 1;
        const nx = dx / len, nz = dz / len;
        girl.position.x += nx * speed * dt;
        girl.position.z += nz * speed * dt;
        // face direction
        const target = Math.atan2(nx, nz);
        let cur = girl.rotation.y;
        let diff = target - cur;
        while (diff > Math.PI) diff -= 2*Math.PI;
        while (diff < -Math.PI) diff += 2*Math.PI;
        girl.rotation.y = cur + diff * Math.min(1, dt * 12);
        // bob
        girl.position.y = Math.abs(Math.sin(now * 0.014)) * 0.12;
        // arm swing
        if (girl.userData.leftArm) {
          girl.userData.leftArm.rotation.x = Math.sin(now * 0.012) * 0.7;
          girl.userData.rightArm.rotation.x = -Math.sin(now * 0.012) * 0.7;
        }
      } else {
        girl.position.y *= 0.85;
        if (girl.userData.leftArm) {
          girl.userData.leftArm.rotation.x *= 0.85;
          girl.userData.rightArm.rotation.x *= 0.85;
        }
      }

      // Clamp
      const r = Math.hypot(girl.position.x, girl.position.z);
      if (r > 36) {
        girl.position.x = girl.position.x / r * 36;
        girl.position.z = girl.position.z / r * 36;
      }

      // Proximity → nearest interactive within range
      let bestNear = null, bestDist = 5.5;
      interactives.forEach(g => {
        const dx = g.position.x - girl.position.x;
        const dz = g.position.z - girl.position.z;
        const d = Math.hypot(dx, dz);
        if (d < bestDist) { bestDist = d; bestNear = g; }
      });
      const nearId = bestNear?.userData?.id || null;
      if (nearId !== stateRef.current.nearbyId) {
        stateRef.current.nearbyId = nearId;
        stateRef.current.nearby = bestNear ? { id: bestNear.userData.id, label: bestNear.userData.label, locked: bestNear.userData.id === 'magic_book' } : null;
        setNearby(stateRef.current.nearby);
      }

      // book float
      if (bookHouse.userData.bookAnim) {
        bookHouse.userData.bookAnim.position.y = 4.5 + Math.sin(now*0.002)*0.3;
        bookHouse.userData.bookAnim.rotation.z = Math.sin(now*0.0015)*0.1;
      }
      // panda + fountain bob
      panda.position.y = 0.5 + Math.sin(now * 0.002) * 0.05;
      // balloon bob
      cloudStation.children.forEach((m, i) => {
        if (m.position.y > 4) m.position.y = 4.6 + Math.sin(now*0.002 + i)*0.15;
      });

      updateCamera();
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tick);
    }
    tick();

    // ────── Cleanup
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('click', onClick);
      renderer.domElement.removeEventListener('mousemove', onMove);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  // Quest scroll overlay (reuse from town.jsx)
  const [questOpen, setQuestOpen] = React.useState(false);
  const [questSeen, setQuestSeen] = React.useState(() => {
    try { return localStorage.getItem('quest-seen') === '1'; } catch(e){ return false; }
  });
  const openQuest = () => {
    setQuestOpen(true);
    setQuestSeen(true);
    try { localStorage.setItem('quest-seen','1'); } catch(e){}
  };

  return (
    <div style={{ position:'absolute', inset:0, overflow:'hidden' }}>
      <div ref={mountRef} style={{ position:'absolute', inset:0 }}/>

      {/* Title banner */}
      <div style={{
        position:'absolute', left:18, top:18, zIndex: 20,
        background:'linear-gradient(180deg,#FFE9C7,#FFD98A)',
        border:'3px solid #C9844A', borderRadius: 20,
        padding:'10px 18px', boxShadow:'0 6px 0 #B57438',
        fontFamily:'var(--font-disp)', fontWeight:800, color:'#7A4F0F',
        fontSize: 22,
      }}>
        🌈 彩虹心情小镇
        <div style={{ fontSize: 12, fontWeight:600, marginTop:2 }}>探索情绪 · 认识自己</div>
      </div>

      {/* Movement hint */}
      <div style={{
        position:'absolute', left: '50%', bottom: 20, transform:'translateX(-50%)', zIndex: 20,
        background:'rgba(255,255,255,.86)', border:'2px solid #3a2818', borderRadius: 14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:700, color:'#3a2818',
        boxShadow:'0 3px 0 #3a2818', fontSize: 14,
      }}>
        ⌨️ 用 <b>W A S D</b> 或 <b>↑ ← ↓ →</b> 走动 · 走到房子前按 <b>Enter</b> 或 <b>点击</b> 进入
      </div>

      {/* Quest scroll button */}
      {!questOpen && (
        <button onClick={openQuest} aria-label="任务单" style={{
          position:'absolute', right: '3%', top: '6%', zIndex: 30,
          background:'transparent', border:'none', padding:0, cursor:'pointer',
          animation:'quest-bob 2.4s ease-in-out infinite',
          filter:'drop-shadow(0 8px 14px rgba(180,120,40,.4))',
        }}>
          <svg width="118" height="138" viewBox="0 0 118 138">
            <circle cx="59" cy="68" r="58" fill="#FFE89A" opacity=".55">
              <animate attributeName="r" values="52;62;52" dur="2.2s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values=".25;.7;.25" dur="2.2s" repeatCount="indefinite"/>
            </circle>
            <defs>
              <linearGradient id="parch2" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#FFF6D9"/><stop offset="1" stopColor="#F2DDA0"/>
              </linearGradient>
              <linearGradient id="rod2" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#C4863F"/><stop offset=".5" stopColor="#8B5A1F"/><stop offset="1" stopColor="#C4863F"/>
              </linearGradient>
            </defs>
            <rect x="14" y="16" width="90" height="14" rx="7" fill="url(#rod2)" stroke="#3A2818" strokeWidth="2"/>
            <circle cx="14" cy="23" r="9" fill="#C4863F" stroke="#3A2818" strokeWidth="2"/>
            <circle cx="104" cy="23" r="9" fill="#C4863F" stroke="#3A2818" strokeWidth="2"/>
            <path d="M 20 28 Q 14 30 18 38 L 18 102 Q 14 110 22 112 L 96 112 Q 104 110 100 102 L 100 38 Q 104 30 98 28 Z" fill="url(#parch2)" stroke="#3A2818" strokeWidth="2.5"/>
            <line x1="30" y1="48" x2="88" y2="48" stroke="#B98A3A" strokeWidth="2.5" strokeLinecap="round" opacity=".55"/>
            <line x1="30" y1="60" x2="80" y2="60" stroke="#B98A3A" strokeWidth="2.5" strokeLinecap="round" opacity=".55"/>
            <line x1="30" y1="72" x2="86" y2="72" stroke="#B98A3A" strokeWidth="2.5" strokeLinecap="round" opacity=".55"/>
            <line x1="30" y1="84" x2="72" y2="84" stroke="#B98A3A" strokeWidth="2.5" strokeLinecap="round" opacity=".55"/>
            <circle cx="59" cy="100" r="13" fill="#E85A4F" stroke="#3A2818" strokeWidth="2"/>
            <text x="59" y="105" textAnchor="middle" fontSize="14" fontWeight="900" fill="#FFE89A" fontFamily="serif">★</text>
            <rect x="14" y="118" width="90" height="14" rx="7" fill="url(#rod2)" stroke="#3A2818" strokeWidth="2"/>
            <circle cx="14" cy="125" r="9" fill="#C4863F" stroke="#3A2818" strokeWidth="2"/>
            <circle cx="104" cy="125" r="9" fill="#C4863F" stroke="#3A2818" strokeWidth="2"/>
          </svg>
        </button>
      )}

      {/* Hint near scroll, before first opened */}
      {!questOpen && !questSeen && (
        <div style={{
          position:'absolute', right:'12%', top:'14%', zIndex: 31,
          animation:'quest-hint 1.6s ease-in-out infinite',
          fontFamily:'var(--font-hand)', background:'#fff', color:'#3A2818',
          padding:'10px 16px', borderRadius: 18, border:'3px solid #3A2818',
          fontSize: 18, fontWeight: 800, boxShadow:'0 6px 0 rgba(0,0,0,.12)',
          whiteSpace:'nowrap', pointerEvents:'none',
        }}>
          点点我！有新任务📜
        </div>
      )}

      {/* Quest modal */}
      {questOpen && (
        <div onClick={() => setQuestOpen(false)} style={{
          position:'fixed', inset:0, zIndex: 100, background:'rgba(40,28,12,.55)',
          display:'flex', alignItems:'center', justifyContent:'center',
          padding: 24, animation:'fade-in .25s ease-out', backdropFilter:'blur(2px)',
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            position:'relative', width:'min(560px, 92vw)',
            animation:'scroll-pop .5s cubic-bezier(.34,1.56,.64,1)',
          }}>
            <div style={{ height: 28, borderRadius: 14, background:'linear-gradient(180deg,#D89A4D,#8B5A1F,#D89A4D)', border:'3px solid #3A2818', position:'relative' }}>
              <div style={{ position:'absolute', left:-14, top:'50%', transform:'translateY(-50%)', width:32, height:32, borderRadius:'50%', background:'#C4863F', border:'3px solid #3A2818'}}/>
              <div style={{ position:'absolute', right:-14, top:'50%', transform:'translateY(-50%)', width:32, height:32, borderRadius:'50%', background:'#C4863F', border:'3px solid #3A2818'}}/>
            </div>
            <div style={{
              background:'linear-gradient(180deg,#FFF6D9,#FBE9B6)', border:'3px solid #3A2818',
              borderTop:'none', borderBottom:'none', padding:'32px 36px 28px',
              boxShadow:'inset 0 0 60px rgba(180,120,40,.18)',
            }}>
              <div style={{ textAlign:'center', marginBottom: 18 }}>
                <div className="h1" style={{ fontSize: 30, color:'#7A4F0F', textShadow:'1px 1px 0 #fff' }}>
                  🎺 今日任务 🎺
                </div>
                <div style={{ marginTop: 6, fontSize: 12, letterSpacing:2, color:'#B98A3A', fontWeight:700 }}>
                  · 小朋友·亲启 ·
                </div>
              </div>
              <div style={{ fontFamily:'var(--font-hand)', fontSize: 19, lineHeight: 1.85, color:'#3A2818' }}>
                <p style={{ marginBottom: 12 }}>
                  <b style={{ background:'linear-gradient(180deg, transparent 60%, #FFD24D 60%)', padding:'0 4px' }}>
                    欢迎来到彩虹心情小镇！
                  </b>
                </p>
                <p style={{ marginBottom: 12 }}>
                  今天，🚂 彩虹列车要载着动物们去小镇森林办音乐会啦！动物朋友们正在收拾行李、准备旅行。
                </p>
                <p style={{ marginBottom: 12 }}>
                  可是，🐰 小兔子有点不敢出门，🦁 小狮子正在发脾气，🐻 小熊也悄悄躲了起来……
                </p>
                <div style={{ marginTop: 16, padding:'14px 16px', background:'rgba(255,255,255,.65)', border:'2px dashed #B98A3A', borderRadius: 14 }}>
                  <p style={{ fontWeight:800, color:'#7A4F0F', fontSize: 20 }}>
                    小朋友，你愿意去看一看小动物们，帮助大家顺利上车吗？
                  </p>
                </div>
              </div>
              <div style={{ marginTop: 20, textAlign:'right', fontFamily:'var(--font-hand)', color:'#7A4F0F', fontSize:18 }}>
                ——镇长 云朵爷爷
              </div>
              <button onClick={() => setQuestOpen(false)} className="btn primary lg" style={{
                marginTop: 14, width:'100%', fontSize: 22, padding:'14px',
              }}>
                出发！去帮助小动物 🚂
              </button>
            </div>
            <div style={{ height: 28, borderRadius: 14, background:'linear-gradient(180deg,#D89A4D,#8B5A1F,#D89A4D)', border:'3px solid #3A2818', position:'relative' }}>
              <div style={{ position:'absolute', left:-14, top:'50%', transform:'translateY(-50%)', width:32, height:32, borderRadius:'50%', background:'#C4863F', border:'3px solid #3A2818'}}/>
              <div style={{ position:'absolute', right:-14, top:'50%', transform:'translateY(-50%)', width:32, height:32, borderRadius:'50%', background:'#C4863F', border:'3px solid #3A2818'}}/>
            </div>
          </div>
        </div>
      )}

      {/* Proximity prompt */}
      {nearby && (
        <div style={{
          position:'absolute', left:'50%', top:'14%', transform:'translateX(-50%)', zIndex: 20,
          background:'#fffaf0', border:'3px solid #3a2818', borderRadius: 16,
          padding:'10px 22px', boxShadow:'0 4px 0 #3a2818',
          fontFamily:'var(--font-disp)', fontWeight:800,
          color:'#3a2818', fontSize: 18, textAlign:'center',
          animation:'pop-in .3s cubic-bezier(.34,1.56,.64,1)',
        }}>
          {nearby.label}
          <div style={{ fontSize:13, color:'#7a5a3a', marginTop:4 }}>
            {nearby.locked
              ? '🔒 即将开放，敬请期待～'
              : '按 Enter 进入 · or click'}
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { Town3D });
