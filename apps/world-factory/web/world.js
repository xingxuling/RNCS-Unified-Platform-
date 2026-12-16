/* Offline world client. The root runtime owns the field. Practice and historical ecology
   consume that same state. Scene meshes, GUI and audio are explicitly presentation layers. */
(() => {
    'use strict';
    const $ = id => document.getElementById(id), canvas = $('scene'), map = $('map'), ctx = map.getContext('2d'), manual = $('manual');
    const errors = [], keys = new Set(), names = ['sample', 'experiment', 'cast', 'refine', 'anchor'];
    let animatedProps=[],inns=[];
    let renderer, world, land, atelier, eco, cam, seed, theme, spread = '', inverse;
    let ready = false, paused = false, activeTime = 0, lag = 0, then = 0, lastFrameAt = 0, frameTimes = [], frameCount = 0, meshTriangles = 0, loadMs = 0, actionCount = 0, lastMap = -1, lastDynamic = -1, dynamic, log = [], rings = [], interactions = [];
    let resolutionMode = 'auto', scaleWindow = [], scaleHistory = [], lastScaleChange = 0;
    let mapBase = null, personalWorld=null;
    const net=window.RNCSNet;
    const practiceStatus=()=>net.active&&net.current?net.current.practice:atelier.status();
    let storageAvailable = true, storeProblem = '', audioCtx = null, score = null, sound = false, focus = .5, eventUntil = 0, drag = null, lastAuto = 0, loadNote = '';
    const localKey = () => ['rncs.root-world.3', theme, seed, spread === '' ? 'auto' : spread].join('.');
    const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
    const smooth = (a, b, k) => a + (b - a) * k;
    const cell = (x, z) => ({ x: clamp(Math.floor((x / 180 + .5) * world.size), 0, world.size - 1), y: clamp(Math.floor((z / 180 + .5) * world.size), 0, world.size - 1) });
    const position = (gx, gy) => [(gx + .5) * 180 / world.size - 90, (gy + .5) * 180 / world.size - 90];
    function failure(e) { const s = String(e?.message || e); errors.push(s); $('loading').textContent = s; $('loading').style.display = 'grid'; console.error(e); }
    function note(msg, record = true) { if (!msg)
        return; $('event').textContent = msg; $('event').classList.add('on'); eventUntil = performance.now() + 3300; if (record) {
        log.unshift({ tick: world.tick, message: msg });
        if (log.length > 18)
            log.pop();
    } }
    function storageRead(key) { try {
        return localStorage.getItem(key);
    }
    catch (e) {
        storageAvailable = false;
        storeProblem = e.name;
        return null;
    } }
    function storageWrite(key, value) { try {
        localStorage.setItem(key, value);
        storageAvailable = true;
        return true;
    }
    catch (e) {
        storageAvailable = false;
        storeProblem = e.name;
        return false;
    } }
    function snapshot() { if(net.active)return net.exportSnapshot(); return { format: 3, world: RNCSRoot.save(world), practice: atelier.save(), ecology: RNCSLegacyEcology.snapshot(eco), camera: { ...cam }, theme, seed, spread, log: log.slice(), actionCount, focus }; }
    function save(show = true) { if(net.active)return net.checkpoint(show); if (!ready)
        return false; let ok = false; try {
        ok = storageWrite(localKey(), JSON.stringify(snapshot()));
        if (ok)
            storageWrite('rncs.root-world.last', JSON.stringify({ theme, seed, spread }));
    }
    catch (e) {
        storageAvailable = false;
        storeProblem = e.name;
    } if (show)
        note(ok ? '进度已保存到此设备。' : '设备存储不可用，当前进度仅在本次窗口有效。', false); return ok; }
    function generate(args = {}, remember = true) {
        const start = performance.now();
        if(net.active && !args.shared)throw Error('返回个人世界后可以更换种子。');
        if (ready && remember)
            save(false);
        const nextSeed = Number(args.seed ?? 4717);
        if (!Number.isInteger(nextSeed) || nextSeed < 0 || nextSeed > 4294967295)
            throw Error('种子须为 0 至 4294967295 的整数。');
        const nextTheme = args.theme === 'orbital' ? 'orbital' : 'cultivation', nextSpread = args.spread == null || args.spread === '' ? '' : Number(args.spread);
        if (nextSpread !== '' && (!Number.isFinite(nextSpread) || nextSpread < 0 || nextSpread > 1))
            throw Error('扩散目标须在 0 至 1 之间。');
        const result=args.descriptor?{ok:true,engine:args.descriptor,inverse:args.descriptor.provenance}:RNCSRoot.generate({ theme: nextTheme, seed: nextSeed, size: args.size||32, ...(nextSpread === '' ? {} : { target: { spread: nextSpread } }) });
        if (!result.ok)
            throw Error('该扩散目标在当前候选约束下无解。');
        seed = nextSeed;
        theme = nextTheme;
        spread = nextSpread;
        inverse = result.inverse;
        let saved = null;
        loadNote = '';
        const raw = args.fresh ? null : storageRead(localKey());
        if (raw) {
            try {
                const v = JSON.parse(raw);
                if (v.format !== 3 || v.world.engine.id !== result.engine.id)
                    throw Error('存档版本或目标不匹配');
                const loaded = RNCSRoot.restore(v.world), actor = RNCSPractice.create(loaded, v.practice), ec = RNCSLegacyEcology.restore(v.ecology);
                world = loaded;
                atelier = actor;
                eco = ec;
                saved = v;
            }
            catch (e) {
                loadNote = '旧进度校验失败，已从对应种子重建。';
            }
        }
        if (!saved) {
            world = RNCSRoot.createWorld(result.engine);
            atelier = RNCSPractice.create(world);
            eco = RNCSLegacyEcology.create(world, seed, 24);
        }
        if(args.manifest)world.manifest=args.manifest;
        world.dynamics=args.dynamics||null;
        world.habitat=args.manifest?.habitat||null;
        land = RNCSLandscape.build(world,seed,theme,args.region,args.manifest?.scene,args.manifest?.appearance);
        land.habitat=args.manifest?.habitat||null;
        if(land.habitat)RNCSHabitat.build(land.habitat,land);
        inns=(!args.region||args.region.key==='0,0')?(args.manifest?.studio?.objects||[]).filter(o=>o.visible&&RNCSInn.supports(o.kind)):[];
        animatedProps=[];
        if(!args.region||args.region.key==='0,0')for(const item of args.manifest?.studio?.objects||[])
            if(item.kind==='wheel'&&item.speed&&item.visible)animatedProps.push(item);
            else RNCSLandscape.authored(land.mesh,item,land.floor(item.x,item.z));
        mapBase = null;
        meshTriangles = renderer.upload(land.mesh);
        land.mesh = null;
        const sp = land.spawn;
        cam = { ...sp, y: land.floor(sp.x, sp.z) + 2.95 };
        if (saved?.camera && ['x', 'y', 'z', 'yaw', 'pitch'].every(k => Number.isFinite(saved.camera[k])))
            cam = { ...saved.camera };
        log = saved?.log || [];
        actionCount = saved?.actionCount || 0;
        focus = saved?.focus ?? .5;
        document.body.classList.toggle('orbital', land.orbital);
        $('focus').value = String(Math.round(100 * focus));
        $('focus-val').textContent = Math.round(100 * focus) + '%';
        $('region-kind').textContent = land.orbital ? '轨道观测区' : '山海修行界';
        const sg = seed >>> 0;
        $('region').textContent = land.orbital ? ['苍穹环带', '星潮裂谷', '远星穹原', '回声星原'][sg % 4] : ['云岫川', '镜澜川', '鹤鸣川', '青霄泽'][sg % 4];
        $('field-name').textContent = land.orbital ? '此地通量' : '此地灵息';
        $('seed').value = String(seed);
        $('theme').value = theme;
        $('spread').value = String(spread);
        document.querySelector('[data-act="cast"] span').textContent = land.orbital ? '激发' : '施术';
        document.querySelector('[data-act="refine"] span').textContent = land.orbital ? '聚晶' : '炼制';
        document.querySelector('[data-act="anchor"] span').textContent = land.orbital ? '设阵' : '布阵';
        rings = [];
        interactions = [];
        lag = 0;
        renderer.setScale(1);
        scaleWindow = [];
        scaleHistory = [];
        lastScaleChange = performance.now();
        lastDynamic = -1;
        lastMap = -1;
        lastAuto = world.tick;
        frameTimes = [];
        frameCount = 0;
        ready = true;
        $('loading').style.display = 'none';
        loadMs = performance.now() - start;
        updateHud();
        if (loadNote)
            note(loadNote, false);
        return diagnostics();
    }
    function sharedUpdate(view,first,regionChanged) {
        if(first || regionChanged || (view.engine && world.engine.id!==view.engine.id)) {
            if(!personalWorld)personalWorld={seed,theme,spread};
            generate({seed:view.seed,theme:view.theme,size:view.size,fresh:true,shared:true,descriptor:view.engine,
                region:view.region,manifest:view.manifest,dynamics:view.dynamics},false);
            const me=net.self;
            if(me){cam.x=me.x;cam.z=me.z;cam.y=land.floor(cam.x,cam.z)+2.95;
                if(Number.isFinite(me.yaw))cam.yaw=me.yaw;}
            if(view.manifest?.name)$('region-kind').textContent=view.manifest.name;
            if(view.region?.name)$('region').textContent=view.region.name;
            $('generate').disabled=true;
        }
        if(view.field.length!==world.field.length)throw Error('房主场格尺寸不匹配');
        world.field.set(view.field);world.tick=view.tick;eco.state.day=view.ecology.day;
        const prev=world.dynamics;world.dynamics=view.dynamics||null;
        if(!first&&!regionChanged&&prev&&world.dynamics){
            const recent=world.dynamics.events||[],previous=prev.events||[];
            // Events have no separate sequence ID. Match the longest retained
            // suffix to avoid replay on repeated snapshots or rolling history.
            let common=Math.min(recent.length,previous.length);
            while(common&&JSON.stringify(previous.slice(-common))!==JSON.stringify(recent.slice(0,common)))common--;
            for(const event of recent.slice(common).slice(-4)){
                const actor=view.players.find(p=>p.id===event.actor);
                if(actor){rings.push({x:actor.x,z:actor.z,at:activeTime,type:'transfer'});if(rings.length>12)rings.shift();}
                if(actor&&actor.id!==net.self?.id&&!net.modal)note(actor.name+' · '+event.message,false);
                if(sound&&score)score.cue(RNCSWorldScore.describe(world,cam),actor,cam,event.units);
            }
        }
        eco.state.organisms=view.ecology.organisms;
        renderer.markField();updateHud();if(manual.open)panel();
    }
    function sharedEvent(e) {
        if(e.ok===false||e.kind!=='act')return;
        const local=e.playerId===net.diagnostics().id;
        const who=net.current.players.find(p=>p.id===e.playerId)?.name || '同行者';
        actionCount++;interactions.push({tick:e.tick,action:e.action,ok:e.ok,playerId:e.playerId,cell:cell(e.x,e.z)});
        if(interactions.length>50)interactions.shift();
        log.unshift({tick:e.tick,message:(local?'我':who)+' · '+e.message});if(log.length>18)log.pop();
        if(!local&&['cast','anchor','attune'].includes(e.action))note(who+' · '+e.message,false);
        if(['cast','anchor','attune'].includes(e.action)){
            rings.push({x:e.x,z:e.z,at:activeTime,type:e.action});if(rings.length>12)rings.shift();
            const distance=Math.hypot(e.x-cam.x,e.z-cam.z);
            const lateral=(e.x-cam.x)*Math.cos(cam.yaw)+(e.z-cam.z)*Math.sin(cam.yaw);
            tone(e.action==='attune'?524:392,.23,clamp(lateral/18,-1,1),1/(1+distance/12));
        }
        lastDynamic=-1;
    }
    function leftShared(){
        const local=personalWorld;personalWorld=null;$('generate').disabled=false;
        if(local)generate(local,false);keys.clear();canvas.focus();
    }
    function act(name, opts = {}) {
        if(net.active)return net.action(name,{focus,...opts});
        if (!ready || !names.includes(name))
            return { ok: false, message: '未知操作' };
        const grid = cell(cam.x, cam.z);
        const result = atelier.act(name, grid.x, grid.y, name === 'experiment' ? { focus, ...opts } : opts);
        actionCount++;
        interactions.push({ tick: world.tick, action: name, ok: result.ok, cell: grid });
        if (interactions.length > 50)
            interactions.shift();
        note(result.message);
        if (result.ok) {
            const dirs = [Math.sin(cam.yaw), -Math.cos(cam.yaw)];
            rings.push({ x: cam.x + 1.8 * dirs[0], z: cam.z + 1.8 * dirs[1], at: activeTime, type: name });
            if (rings.length > 10)
                rings.shift();
            tone([262, 330, 440, 349, 392][names.indexOf(name)], .20);
        }
        lastDynamic = -1;
        renderer.markField();
        updateHud();
        const key = document.querySelector('[data-act="' + name + '"]');
        key?.classList.add('active');
        setTimeout(() => key?.classList.remove('active'), 180);
        return result;
    }
    function tick(count = 1) { if(net.active)return world.tick; for (let i = 0; i < count; i++) {
        RNCSRoot.step(world, 1);
        atelier.advance();
        if (world.tick % 24 === 0)
            RNCSLegacyEcology.advance(eco, world);
    } return world.tick; }
    function inspect() {
        if(land.habitat&&net.active){
            const near=RNCSHabitat.nearest(land.habitat,cam.x,cam.z);
            if(near&&near.distance<=land.habitat.interactionRadius){
                $('dynamics-open').click();$('dyn-source').value=near.place.stock;
                return {kind:'stock-place',stock:near.place.stock,distance:near.distance};
            }
        }
        if(net.active&&net.nearSite())return net.action('attune');
        for(const resident of RNCSMorphology.residents(land,world,0)){
            const distance=Math.hypot(resident.x-cam.x,resident.z-cam.z);
            if(distance>5)continue;
            globalThis.RNCSCharacters?.attach(resident,world,land);
            const a=resident.agent;
            const message=(resident.name||a.id)+' 照看 '+a.home+'，目标 '+a.need+'，现有 '+resident.home.quantity+
                (a.lastChoice?'。上一次前往 '+a.lastChoice:'。正在观察周围')+'。按 J 可以查看共同经历。';
            note(message);return {kind:'resident',id:a.id,distance,message};
        }
        const nearby = land.landmarks.map(p => ({ ...p, kind: 'landmark' }));
        for (const a of practiceStatus().actors) {
            const [x, z] = position(a.x, a.y);
            nearby.push({ x, z, name: (land.orbital ? '科考员 ' : '修行者 ') + a.id, kind: 'actor', actor: a });
        }
        nearby.sort((a, b) => Math.hypot(a.x - cam.x, a.z - cam.z) - Math.hypot(b.x - cam.x, b.z - cam.z));
        const p = nearby[0], dist = Math.hypot(p.x - cam.x, p.z - cam.z), c = cell(p.x, p.z), f = world.field[c.y * world.size + c.x], known = p.actor?.known;
        const law = known ? (typeof known === 'string' ? known : known.name || known.fingerprint || '已记录') : '尚在探索';
        const message = p.name + ' · 距离 ' + Math.round(dist) + ' · 场量 ' + f.toFixed(3) + (p.kind === 'actor' ? ' · 规律 ' + law : ' · 材料 ' + world.material[c.y * world.size + c.x]);
        note(message);
        if (manual.open)
            panel();
        return { kind: p.kind, name: p.name, distance: dist, cell: c, field: f, law: known || null, message };
    }
    async function exportWorld() { try {
        const saved=await snapshot(),blob=new Blob([JSON.stringify(saved)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
        a.href=url;a.download='RNCS-'+theme+'-'+seed+'-T'+saved.world.tick+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
        note('已导出世界、研究记录和主体状态。',false);
    } catch(error){note('导出失败 · '+error.message,false);} }
    function tone(freq,sec,pan=0,level=1){
        if(!sound||!audioCtx)return;
        const v=audioCtx.createOscillator(),a=audioCtx.createGain(),t=audioCtx.currentTime;
        v.type='sine';v.frequency.value=freq;a.gain.setValueAtTime(.0001,t);
        a.gain.exponentialRampToValueAtTime(Math.max(.00011,.047*level),t+.022);a.gain.exponentialRampToValueAtTime(.0001,t+sec);
        v.connect(a);
        if(audioCtx.createStereoPanner){const p=audioCtx.createStereoPanner();p.pan.value=pan;a.connect(p);p.connect(audioCtx.destination);}
        else a.connect(audioCtx.destination);
        v.start();v.stop(t+sec+.02);
    }
    async function toggleSound() { try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            score=RNCSWorldScore.graph(audioCtx);
        }
        await audioCtx.resume();
        sound = !sound;
        score.gate(sound);score.update(RNCSWorldScore.describe(world,cam));
        $('sound').setAttribute('aria-pressed',String(sound));
        $('sound').querySelector('small').textContent = sound ? '开' : '关';
    }
    catch (e) {
        note('此设备无法初始化声场。', false);
    } }
    function updateHud() {
        const c = cell(cam.x, cam.z), f = world.field[c.x + c.y * world.size];
        $('field-value').textContent = f.toFixed(2);
        $('field-meter').style.width = (100 * f / (.33 + Math.abs(f))) + '%';
        $('coordinates').textContent = c.x.toString().padStart(2, '0') + ' / ' + c.y.toString().padStart(2, '0');
        const bearing = ((cam.yaw * 180 / Math.PI) % 360 + 360) % 360, dir = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][Math.round(bearing / 45) % 8];
        $('heading').textContent = dir + '  ' + String(Math.round(bearing) % 360).padStart(3, '0') + '°';
        let nearest = land.landmarks.reduce((a, p) => Math.hypot(cam.x - p.x, cam.z - p.z) < Math.hypot(cam.x - a.x, cam.z - a.z) ? p : a, land.landmarks[0]);
        $('zone').textContent = nearest.name + '附近　／　' + (land.orbital ? '轨道科考区' : '山川灵脉区');
        if (sound && score)score.update(RNCSWorldScore.describe(world,cam));
    }
    function drawMap() {
        const n = map.width, r = n / 2 - .5;
        ctx.clearRect(0, 0, n, n);
        ctx.save();
        ctx.beginPath();
        ctx.arc(n / 2, n / 2, r, 0, Math.PI * 2);
        ctx.clip();
        if (!mapBase) {
            mapBase = document.createElement('canvas');
            mapBase.width = n;
            mapBase.height = n;
            const baseCtx = mapBase.getContext('2d');
            const dim = 36, step = n / dim;
            for (let z = 0; z < dim; z++)
                for (let x = 0; x < dim; x++) {
                    const X = x / dim * 180 - 90, Z = z / dim * 180 - 90, h = land.h(X, Z);
                    const shade = clamp(Math.round(h * 3), -7, 48);
                    baseCtx.fillStyle = land.orbital ? 'rgb(' + (100 + shade) + ',' + (104 + shade) + ',' + (112 + shade) + ')' : h < .12 ? '#4c7a7b' : 'rgb(' + (108 + shade) + ',' + (123 + shade) + ',' + (95 + shade) + ')';
                    baseCtx.fillRect(x * step, z * step, step + .5, step + .5);
                }
            baseCtx.strokeStyle = '#e2dcb947';
            baseCtx.lineWidth = .8;
            for (let i = 1; i < 6; i++) {
                baseCtx.beginPath();
                baseCtx.moveTo(i * n / 6, 0);
                baseCtx.lineTo(i * n / 6, n);
                baseCtx.moveTo(0, i * n / 6);
                baseCtx.lineTo(n, i * n / 6);
                baseCtx.stroke();
            }
            for (const p of land.landmarks) {
                baseCtx.fillStyle = '#f3cc83';
                baseCtx.fillRect((p.x + 90) / 180 * n - 2, (p.z + 90) / 180 * n - 2, 4, 4);
            }
        }
        ctx.drawImage(mapBase, 0, 0);
        if(land.habitat){
            const xy=v=>(v+90)*n/180;ctx.strokeStyle='#c9d1af';ctx.lineWidth=1;
            for(const r of land.habitat.roads){
                if(r.closed)continue;
                const stops=land.habitat.gates||land.habitat.places;
                const a=stops[r.a],b=stops[r.b];ctx.beginPath();ctx.moveTo(xy(a.x),xy(a.z));ctx.lineTo(xy(b.x),xy(b.z));ctx.stroke();
            }
            for(const p of land.habitat.places){
                const x=xy(p.x),z=xy(p.z);ctx.fillStyle='#f4e5a8';ctx.fillRect(x-1.5,z-1.5,3,3);
                const stock=net.current?.order&&world.dynamics?.stocks.find(s=>s.id===p.stock);
                if(stock&&stock.quantity){ctx.beginPath();ctx.strokeStyle='#fff1ad';ctx.lineWidth=1.8;
                    ctx.arc(x,z,4,-Math.PI/2,-Math.PI/2+Math.PI*2*stock.quantity/stock.capacity);ctx.stroke();}
            }
        }
        for (const a of practiceStatus().actors) {
            const [x, z] = position(a.x, a.y);
            ctx.fillStyle = '#b6efe6';
            ctx.fillRect((x + 90) / 180 * n, (z + 90) / 180 * n, 2.7, 2.7);
        }
        net.minimap(ctx,n);
        ctx.translate((cam.x / 180 + .5) * n, (cam.z / 180 + .5) * n);
        ctx.rotate(cam.yaw);
        ctx.fillStyle = '#fff4d0';
        ctx.strokeStyle = '#594c3a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(5.2, 5);
        ctx.lineTo(0, 2.8);
        ctx.lineTo(-5.2, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
    function movingMesh(t) {
        const { Mesh, entity, ring, rgb } = RNCSLandscape, m = new Mesh(), s = practiceStatus(), orb = land.orbital;
        let actorIndex = 0;
        for (const a of s.actors) {
            const [x, z] = position(a.x, a.y), f = world.field[a.y * world.size + a.x];
            const tier=RNCSWorldPages.residentTier(land,"actor/"+a.id,x,z,cam);
            entity(m, x, land.floor(x, z), z, 1.15, t * (2.2 + f) + a.id, orb, false, a.known,{tier,seconds:t,cadence:2.2+f});
            actorIndex++;
        }
        for (const a of eco.state.organisms) {
            const c = RNCSLegacyEcology.cell(eco, world, a.x, a.y), [x, z] = position(c.x, c.y);
            entity(m, x, land.floor(x, z), z, .82, t * (a.lastAction === 'move' ? 4 : 1) + a.x, orb, true, 0);
        }
        for (const a of s.formations || []) {
            if (a.fuel <= 0)
                continue;
            const [x, z] = position(a.x, a.y), y = land.floor(x, z);
            m.cone(x, y, z, .32, .18, 1.2, 5, rgb(orb ? '#7bbfc8' : '#c0ab75'));
            ring(m, x, y + 1.65, z, .45, .075, rgb(orb ? '#87ebed' : '#ffe4a0'), 2, .3);
        }
        // Physical field changes drive chroma and height of tracer particles at near sites.
        for (let i = 0; i < 44; i++) {
            const j = (i * 97 + land.seed) % world.field.length, gx = j % world.size, gy = Math.floor(j / world.size), f = Math.max(0, world.field[j]);
            if (f < .09)
                continue;
            const [bx, bz] = position(gx, gy);
            if ((bx - cam.x) ** 2 + (bz - cam.z) ** 2 > 2600)
                continue;
            const x = bx + Math.sin(t * .35 + i) * 1.3, z = bz + Math.cos(t * .35 + i) * 1.3, y = land.floor(x, z) + .9 + Math.sin(t + f + i) * .25 + Math.min(2, f) * 1.15;
            m.cone(x, y, z, .07, .11, .14, 4, rgb(orb ? '#8df5ed' : '#ffe2a1'), 0, 2);
        }
        rings = rings.filter(a => t - a.at < 1.9);
        for (const a of rings) {
            const age = t - a.at, r = .30 + age * 1.9, y = land.floor(a.x, a.z) + .26;
            const color = rgb(orb ? '#89ebe9' : a.type === 'cast' ? '#f3d981' : '#c2ecd4');
            for (let i = 0; i < 16; i++) {
                const angle = i * Math.PI / 8;
                let x = a.x + r * Math.cos(angle), z = a.z + r * Math.sin(angle);
                m.cone(x, Math.max(y, land.floor(x, z) + .18) + .32 * age, z, .072 * (2 - age), 0, .32 + (1.8 - age) * .22, 4, color, 0, 2);
            }
        }
        const residents=RNCSMorphology.residents(land,world,t,cam);
        if(globalThis.RNCSCharacters)for(const r of residents)RNCSCharacters.attach(r,world,land);
        land.residentView=residents.map(r=>({id:r.agent.id,name:r.name,characterLOD:r.characterLOD,x:r.x,z:r.z,lod:r.lod,triangles:r.frame.length/36}));
        m.instances.push(...residents);
        if(land.habitat&&world.dynamics){
            RNCSHabitat.activity(m,land,world.dynamics);
        }
        net.draw(m,land,t);
        for(const item of animatedProps)RNCSLandscape.authored(m,item,land.floor(item.x,item.z),t);
        return m;
    }
    function panel() {
        const s = practiceStatus(), o = RNCSRoot.observe(world);
        const gs = land.geometry;
        const rows = [['生成种子', seed], ['计算结构', world.engine.id], ['时间步', world.tick], ['场总量', o.mass.toFixed(3)], ['实测扩散率', (100 * world.engine.response.spread).toFixed(1) + '%'], ['采样 / 已知规律', s.samples + ' / ' + s.known], ['储量 / 炼制 / 阵位', s.stock + ' / ' + s.crafts + ' / ' + s.anchors], ['研究者 / 生态个体', s.actors.length + ' / ' + eco.state.organisms.length], ['画面 / 渲染比例', canvas.width + '×' + canvas.height + ' / ' + Math.round(renderer.scale * 100) + '%'], ['地形三角面', 2 * land.res ** 2], ['采样地形均方根误差', Number.isFinite(gs.rms) ? gs.rms.toFixed(3) : '—']];
        $('stats').replaceChildren();
        for (const [a, b] of rows) {
            const dt = document.createElement('dt'), dd = document.createElement('dd');
            dt.textContent = a;
            dd.textContent = b;
            $('stats').append(dt, dd);
        }
        $('journal').replaceChildren();
        for (const item of (log.length ? log : [{ message: '采样后，这里会保留实验反馈。' }]).slice(0, 8)) {
            const li = document.createElement('li');
            li.textContent = (item.tick === undefined ? '' : 'T' + item.tick + '　') + item.message;
            $('journal').append(li);
        }
    }
    function togglePanel() { if (manual.open) {
        manual.close();
        canvas.focus();
    }
    else {
        panel();
        manual.showModal();
        keys.clear();
    } }
    function visitInn(){
        if(!ready||manual.open||paused||!inns.length)return;
        if(net.active){note('室内漫游只支持单人模式');return;}
        const door=RNCSInn.nearest(inns,cam);
        if(!door){note('请走到可进入建筑的正门附近，再按 V');return;}
        keys.clear();drag=null;
        RNCSInn.open(door,world,()=>{then=performance.now();canvas.focus()},true);
    }
    function frame(stamp) {
        if(RNCSInn.active()){then=stamp;requestAnimationFrame(frame);return;}
        if (!ready) {
            requestAnimationFrame(frame);
            return;
        }
        const raw = then ? Math.max(0, (stamp - then) / 1000) : 0;
        then = stamp;
        if (raw && document.visibilityState !== 'hidden') {
            frameTimes.push(raw * 1000);
            if (frameTimes.length > 180)
                frameTimes.shift();
            frameCount++;
            if (resolutionMode === 'auto' && !manual.open && raw < .4 && raw > .002) {
                scaleWindow.push(raw * 1000);
                if (scaleWindow.length >= 40 && stamp - lastScaleChange > 2400) {
                    const sorted = scaleWindow.sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)], v = renderer.scale, next = med > 36 ? Math.max(.60, v - .12) : med < 23 ? Math.min(1, v + .08) : v;
                    scaleWindow = [];
                    if (next !== v) {
                        renderer.setScale(next);
                        lastScaleChange = stamp;
                        scaleHistory.push({ tick: world.tick, from: v, to: next, medianMs: med });
                        if (scaleHistory.length > 20)
                            scaleHistory.shift();
                    }
                }
            }
        }
        const dt = Math.min(raw, .24);
        if (!paused && !manual.open && !net.modal && !document.hidden) {
            activeTime += dt;
            if(!net.active){
                lag+=dt*6;const steps=Math.min(4,Math.floor(lag));if(steps){tick(steps);lag-=steps;}
            }
            let z = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0), x = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0), rot = (keys.has('KeyE') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyQ') || keys.has('ArrowLeft') ? 1 : 0);
            cam.yaw += rot * dt * 1.35;
            const L = Math.hypot(x, z) || 1, speed = dt * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 13 : 7.3);
            const dx=(Math.cos(cam.yaw)*x+Math.sin(cam.yaw)*z)/L,dz=(Math.sin(cam.yaw)*x-Math.cos(cam.yaw)*z)/L;
            if(net.active){
                net.move(dx,dz,cam.yaw,keys.has('ShiftLeft')||keys.has('ShiftRight'));
                const me=net.self;if(me){
                    const blend=1-Math.exp(-dt*26);
                    cam.x=smooth(cam.x,me.x,blend);cam.z=smooth(cam.z,me.z,blend);
                }
            } else {
                cam.x=clamp(cam.x+dx*speed,-88,88);cam.z=clamp(cam.z+dz*speed,-88,88);
            }
            cam.y = smooth(cam.y, land.floor(cam.x, cam.z) + 2.95, 1 - Math.exp(-dt * 10));
            if (!net.active && world.tick - lastAuto >= 144) {
                save(false);
                lastAuto = world.tick;
            }
        }
        if (stamp - lastDynamic > 110 || lastDynamic < 0) {
            if(window.RNCSStockPlaces)RNCSStockPlaces.refresh(land,world,net);
            dynamic = movingMesh(activeTime);
            lastDynamic = stamp;
        }
        if (stamp - lastMap > 220 || lastMap < 0) {
            drawMap();
            updateHud();
            lastMap = stamp;
        }
        renderer.draw(cam, land, world, activeTime, dynamic);
        net.overlays(cam,land);
        if (stamp > eventUntil)
            $('event').classList.remove('on');
        lastFrameAt = performance.now();
        requestAnimationFrame(frame);
    }
    function diagnostics() { if (!ready)
        return { ready: false, errors: errors.slice() }; const a = frameTimes.slice().sort((a, b) => a - b), mean = a.reduce((x, y) => x + y, 0) / Math.max(1, a.length); return { ready, seed, theme, spread, tick: world.tick, engineId: world.engine.id, world: RNCSRoot.observe(world), camera: { ...cam }, cell: cell(cam.x, cam.z), practice: practiceStatus(), multiplayer:net.diagnostics(), ecology: { day: eco.state.day, organisms: eco.state.organisms.length, claims: eco.context.encyclopedia.size }, motion:renderer.motion(), geometry: land.geometry, triangleCount: meshTriangles, resolutionMode, renderScale: renderer.scale, streaming:renderer.visibility.streaming,surfaces:renderer.visibility.surfaces,residents:land.residentView,scaleHistory: scaleHistory.slice(), loadMs, interactions: interactions.slice(), actionCount, storageAvailable, storeProblem, errors: errors.slice(), frameCount, frameSamples: a.length, meanFrameMs: mean, p95FrameMs: a[Math.min(a.length - 1, Math.floor(a.length * .95))] || 0, fps: mean ? 1000 / mean : 0, backing: [canvas.width, canvas.height], lastFrameAt }; }
    window.RNCSPlay = { get ready() { return ready; }, get world() { return world; }, get engine() { return world?.engine; }, get camera() { return cam; }, get tick() { return world?.tick; }, get seed() { return seed; }, get practice() { return atelier; }, get ecology() { return eco; }, get errors() { return errors.slice(); }, get interactions() { return interactions.slice(); }, get land() { return land; }, get inverse() { return inverse; }, diagnostics, generate, act, inspect, exportWorld, save, snapshot, setResolution(mode) { resolutionMode = mode === 'full' ? 'full' : 'auto'; renderer.setScale(1); scaleWindow = []; lastScaleChange = performance.now(); $('resolution').value = resolutionMode; }, step(count = 1) { if (!Number.isSafeInteger(count) || count < 1 || count > 100000)
            throw RangeError('steps'); return tick(count); }, setPaused(v) { paused = !!v; return paused; }, get paused() { return paused; } };
    for (const el of document.querySelectorAll('[data-act]'))
        el.onclick = () => act(el.dataset.act);
    for (const el of document.querySelectorAll('[data-key]')) {
        el.onpointerdown = e => { e.preventDefault(); el.setPointerCapture(e.pointerId); keys.add(el.dataset.key); };
        el.onpointerup = el.onpointercancel = () => keys.delete(el.dataset.key);
    }
    $('inspect').onclick = inspect;
    $('export').onclick = exportWorld;
    $('resolution').onchange = () => RNCSPlay.setResolution($('resolution').value);
    $('sound').onclick = toggleSound;
    $('panel-open').onclick = togglePanel;
    $('close').onclick = togglePanel;
    $('save').onclick = () => save(true);
    $('focus').oninput = () => { focus = Number($('focus').value) / 100; $('focus-val').textContent = Math.round(focus * 100) + '%'; };
    $('generate').onclick = () => { try {
        generate({ seed: $('seed').value, theme: $('theme').value, spread: $('spread').value });
        manual.close();
        canvas.focus();
        note('已进入世界，目标扩散率 ' + Math.round(world.engine.response.spread * 100) + '%。', false);
    }
    catch (e) {
        note(e.message, false);
        $('generate').textContent = '无法生成 · ' + e.message;
    } };
    window.addEventListener('keydown', e => { if (!ready||net.modal)
        return; if (e.key === 'Tab' && (!manual.open || e.target === document.body || e.target === canvas)) {
        e.preventDefault();
        togglePanel();
        return;
    } if (manual.open)
        return; if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code))
        e.preventDefault(); if(e.code==='KeyV'&&!e.repeat){visitInn();return;} keys.add(e.code); if (!e.repeat && e.code === 'KeyF')
        inspect(); if(!e.repeat&&e.code==='Digit6'&&net.active)net.action('attune'); if (!e.repeat && /^Digit[1-5]$/.test(e.code))
        act(names[Number(e.code.at(-1)) - 1]); });
    window.addEventListener('keyup', e => keys.delete(e.code));
    window.addEventListener('blur',()=>{keys.clear();if(net.active)net.move(0,0,cam.yaw);});
    window.addEventListener('pagehide', () => save(false));
    canvas.onpointerdown = e => { if (e.button !== 0 && e.button !== 2)
        return; canvas.focus(); canvas.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY }; };
    canvas.onpointermove = e => { if (!drag || !cam)
        return; cam.yaw += (e.clientX - drag.x) * .0042; cam.pitch = clamp(cam.pitch - (e.clientY - drag.y) * .0035, -1.15, 1.05); drag = { x: e.clientX, y: e.clientY }; };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
    canvas.oncontextmenu = e => e.preventDefault();
    document.addEventListener('visibilitychange', () => { if (document.hidden) {
        keys.clear();
        save(false);
    }
    else
        then = 0; });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; failure(new Error('图形上下文已中断，请重新打开世界。')); });
    try {
        renderer = RNCSLandscape.createRenderer(canvas);
        const params = new URLSearchParams(location.search);
        let last = {};
        try {
            last = JSON.parse(storageRead('rncs.root-world.last') || '{}') || {};
        }
        catch { }
        generate({ theme: params.get('theme') || last.theme || 'cultivation', seed: params.get('seed') ?? last.seed ?? 4717, spread: params.get('spread') ?? last.spread ?? '', fresh: params.get('fresh') === '1' }, false);
        net.boot({
            state:sharedUpdate,event:sharedEvent,left:leftShared,note,
            beforeJoin:()=>{if(!net.active)save(false);},
            stop:()=>{keys.clear();if(net.active)net.move(0,0,cam.yaw);},focus:()=>canvas.focus(),
            camera:()=>cam,focusValue:()=>focus,face:(x,z)=>{cam.yaw=Math.atan2(x-cam.x,cam.z-z);cam.pitch=0;}
        });
        requestAnimationFrame(frame);
    }
    catch (e) {
        failure(e);
    }
})();
