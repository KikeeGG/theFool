/* the fool — lógica de la app: biblioteca, reproductor, importación y menú */
(() => {
    const $ = s => document.querySelector(s);
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    } [c]));
    const fmt = t => {
        t = Math.max(0, Math.round(t || 0));
        return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')
    };
    const I = {
        play: '<svg class="i" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
        pause: '<svg class="i" viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>'
    };
    const X_ICON = '<svg viewBox="0 0 24 24"><path d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7 2.9 18.3 9.2 12 2.9 5.7 4.3 4.3l6.3 6.3 6.3-6.3z"/></svg>';
    const au = $('#au');
    let db = null,
        tracks = [],
        arts = new Map(),
        curUrl = null,
        seeking = false;
    const st = {
        cur: null,
        shuffle: false,
        repeat: 'all',
        order: [],
        q: '',
    };
    try {
        Object.assign(st, JSON.parse(localStorage.getItem('fool.st') || '{}'))
    } catch (e) {}
    const save = () => {
        try {
            localStorage.setItem('fool.st', JSON.stringify({
                shuffle: st.shuffle,
                repeat: st.repeat,
                cur: st.cur
            }))
        } catch (e) {}
    };
    let tt;
    
    function toast(m, ms = 2600) {
        const t = $('#toast');
        t.textContent = m;
        t.classList.add('show');
        clearTimeout(tt);
        tt = setTimeout(() => t.classList.remove('show'), ms)
    }
    
    function openDB() {
        return new Promise((res, rej) => {
            try {
                const r = indexedDB.open('ecos', 1);
                r.onupgradeneeded = () => r.result.createObjectStore('tracks', {
                    keyPath: 'id'
                });
                r.onsuccess = () => res(r.result);
                r.onerror = () => rej(r.error)
            } catch (e) {
                rej(e)
            }
        })
    }
    
    function tx(mode, fn) {
        return new Promise((res, rej) => {
            const t = db.transaction('tracks', mode);
            const req = fn(t.objectStore('tracks'));
            t.oncomplete = () => res(req && req.result);
            t.onerror = () => rej(t.error)
        })
    }
    
    /* carátula generada en blanco y negro, con el barrido del logo */
    function art(t) {
        if (arts.has(t.id)) return arts.get(t.id);
        let h = 0;
        for (const c of t.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
        const c = document.createElement('canvas');
        c.width = c.height = 400;
        const x = c.getContext('2d');
        x.fillStyle = '#000';
        x.fillRect(0, 0, 400, 400);
        const g = x.createRadialGradient(200, 200, 10, 200, 200, 260);
        g.addColorStop(0, '#2a2a2a');
        g.addColorStop(1, '#000');
        x.fillStyle = g;
        x.fillRect(0, 0, 400, 400);
        const L = ([...(t.title || '').trim()][0] || 'f').toLowerCase();
        x.font = '300px UnifrakturMaguntia, Georgia, serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        for (let i = 6; i > 0; i--) {
            x.fillStyle = `rgba(255,255,255,${.05*i/6+.02})`;
            x.fillText(L, 200 + i * 9 + (h % 7), 212)
        }
        x.fillStyle = '#fff';
        x.shadowColor = 'rgba(255,255,255,.6)';
        x.shadowBlur = 18;
        x.fillText(L, 200, 212);
        x.shadowBlur = 0;
        for (let i = 0; i < 900; i++) {
            x.fillStyle = `rgba(255,255,255,${Math.random()*.12})`;
            x.fillRect(Math.random() * 400, Math.random() * 400, 1, 1)
        }
        const u = c.toDataURL('image/jpeg', .82);
        arts.set(t.id, u);
        return u
    }
    const cover = t => t.coverData || art(t);
    
    const byId = id => tracks.find(t => t.id === id);
    
    function render() {
        $('#count').textContent = String(tracks.length);
        $('#count').hidden = !tracks.length;
        const L = $('#list');
        L.classList.toggle('paused', au.paused);
        if (!tracks.length) {
            L.innerHTML = `<div class="empty">Aún no hay audios.<br>Abre el menú de arriba (las tres rayas) y pulsa <b>Importar audios</b>.</div>`;
            return
        }
        const q = st.q.trim().toLowerCase(),
            rows = tracks.filter(t => !q || (t.title + ' ' + t.author).toLowerCase().includes(q));
        L.innerHTML = rows.length ? rows.map(t => `<div class="row${t.id===st.cur?' cur':''}" role="button" tabindex="0" data-id="${esc(t.id)}"><img src="${cover(t)}" alt="" loading="lazy"><div><div class="t">${esc(t.title)}</div><div class="a">${esc(t.author||'Audio original')}</div></div><div class="d"><span class="eq"><i></i><i></i><i></i></span><span>${fmt(t.duration)}</span><button class="del" data-del="${esc(t.id)}" aria-label="Eliminar">${X_ICON}</button></div></div>`).join('') : `<div class="empty">Nada coincide con “${esc(st.q)}”.</div>`;
    }
    
    function ui() {
        const t = byId(st.cur);
        const p = au.paused ? I.play : I.pause;
        $('#play').innerHTML = p;
        $('#mPlay').innerHTML = p;
        $('#list').classList.toggle('paused', au.paused);
        $('#shuf').classList.toggle('on', st.shuffle);
        $('#shuf').setAttribute('aria-pressed', st.shuffle);
        $('#rep').classList.toggle('on', st.repeat !== 'off');
        $('#repOne').textContent = st.repeat === 'one' ? '1' : '';
        $('#pImg').classList.toggle('spin', !!t && !au.paused);
        $('#pDel').hidden = !t;
        if (t) {
            const c = cover(t);
            $('#pImg').src = c;
            $('#mImg').src = c;
            $('#pLab').textContent = au.paused ? 'EN PAUSA' : 'SONANDO';
            $('#pT').textContent = $('#mT').textContent = t.title;
            $('#pA').textContent = $('#mA').textContent = t.author || 'Audio original'
        } else {
            $('#pImg').src = 'img/logo.jpg';
            $('#pLab').textContent = 'NADA SONANDO';
            $('#pT').textContent = tracks.length ? 'Elige un audio' : 'Sin audios';
            $('#pA').textContent = tracks.length ? 'o pulsa play para empezar' : 'Impórtalos desde el menú';
            $('#tCur').textContent = $('#tDur').textContent = '0:00'
        }
        document.querySelectorAll('.row').forEach(r => r.classList.toggle('cur', r.dataset.id === st.cur));
        showMini();
    }
    
    function buildOrder(first) {
        const ids = tracks.map(t => t.id);
        if (st.shuffle) {
            for (let i = ids.length - 1; i > 0; i--) {
                const j = Math.random() * (i + 1) | 0;
                [ids[i], ids[j]] = [ids[j], ids[i]]
            }
            if (first) {
                ids.splice(ids.indexOf(first), 1);
                ids.unshift(first)
            }
        }
        st.order = ids
    }
    async function play(id) {
        const t = byId(id);
        if (!t) return;
        if (st.cur !== id || !au.src) {
            if (curUrl) URL.revokeObjectURL(curUrl);
            curUrl = URL.createObjectURL(t.blob);
            au.src = curUrl;
            st.cur = id;
            save()
        }
        try {
            await au.play()
        } catch (e) {
            toast('Toca play para empezar')
        }
        setMeta(t);
        ui()
    }
    
    function step(d, auto) {
        if (!tracks.length) return;
        if (!st.order.length || !st.order.includes(st.cur)) buildOrder(st.cur);
        let i = st.order.indexOf(st.cur) + d;
        if (i >= st.order.length) {
            if (auto && st.repeat === 'off') {
                au.pause();
                au.currentTime = 0;
                ui();
                return
            }
            if (st.shuffle) buildOrder();
            i = 0
        }
        if (i < 0) i = st.order.length - 1;
        play(st.order[i])
    }
    
    function prev() {
        if (au.currentTime > 3) {
            au.currentTime = 0;
            return
        }
        step(-1)
    }
    
    function toggle() {
        if (!st.cur) {
            if (tracks.length) {
                buildOrder(st.shuffle ? tracks[Math.random() * tracks.length | 0].id : tracks[0].id);
                play(st.order[0])
            } else openMenu();
            return
        }
        au.paused ? play(st.cur) : au.pause()
    }
    au.addEventListener('ended', () => {
        if (st.repeat === 'one') {
            au.currentTime = 0;
            au.play().catch(() => {});
            return
        }
        step(1, true)
    });
    ['play', 'pause'].forEach(e => au.addEventListener(e, () => {
        ui();
        if ('mediaSession' in navigator) navigator.mediaSession.playbackState = au.paused ? 'paused' : 'playing'
    }));
    au.addEventListener('timeupdate', () => {
        const d = au.duration || byId(st.cur)?.duration || 0,
            p = d ? au.currentTime / d : 0;
        $('#mBar').style.width = p * 100 + '%';
        if (!seeking) {
            $('#seek').value = p * 1000;
            $('#seek').style.setProperty('--p', p * 100 + '%')
        }
        $('#tCur').textContent = fmt(au.currentTime);
        $('#tDur').textContent = fmt(d);
        try {
            if (d && isFinite(d)) navigator.mediaSession?.setPositionState?.({
                duration: d,
                position: Math.min(au.currentTime, d),
                playbackRate: 1
            })
        } catch (e) {}
    });
    
    function setMeta(t) {
        if (!('mediaSession' in navigator)) return;
        try {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: t.title,
                artist: t.author || 'Audio original',
                album: 'the fool',
                artwork: [{
                    src: cover(t),
                    sizes: '400x400',
                    type: 'image/jpeg'
                }]
            })
        } catch (e) {}
    }
    if ('mediaSession' in navigator) {
        const ms = navigator.mediaSession,
            h = (a, f) => {
                try {
                    ms.setActionHandler(a, f)
                } catch (e) {}
            };
        h('play', () => play(st.cur));
        h('pause', () => au.pause());
        h('previoustrack', prev);
        h('nexttrack', () => step(1));
        h('seekto', e => {
            au.currentTime = e.seekTime
        })
    }
    
    /* mini reproductor: solo cuando el grande no se ve */
    let playerVisible = true;
    
    function showMini() {
        const on = !!byId(st.cur) && !playerVisible;
        $('#mini').classList.toggle('show', on);
        $('#mini').setAttribute('aria-hidden', !on)
    }
    const io = new IntersectionObserver(es => {
        playerVisible = es[0].isIntersecting;
        showMini()
    }, {
        threshold: .15
    });
    io.observe($('#player'));
    /* Calavera anclada arriba: aparece en la barra cuando la grande sale de la pantalla */
    const ioLogo = new IntersectionObserver(es => {
        document.querySelector('.bar').classList.toggle('fija', !es[0].isIntersecting)
    }, {
        rootMargin: '-60px 0px 0px 0px'
    });
    ioLogo.observe(document.querySelector('.logo'));
    $('#mUp').onclick = () => $('#player').scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });
    
    function probe(blob) {
        return new Promise(r => {
            const a = new Audio(),
                u = URL.createObjectURL(blob);
            let ok = false;
            const done = v => {
                if (ok) return;
                ok = true;
                URL.revokeObjectURL(u);
                r(v)
            };
            a.preload = 'metadata';
            a.onloadedmetadata = () => done(isFinite(a.duration) ? a.duration : 0);
            a.onerror = () => done(0);
            setTimeout(() => done(0), 5000);
            a.src = u
        })
    }
    async function toData(url) {
        try {
            const c = new AbortController();
            setTimeout(() => c.abort(), 5000);
            const b = await (await fetch(url, {
                signal: c.signal
            })).blob();
            if (!/^image\//.test(b.type)) return '';
            return await new Promise(r => {
                const f = new FileReader();
                f.onload = () => r(f.result);
                f.onerror = () => r('');
                f.readAsDataURL(b)
            })
        } catch (e) {
            return ''
        }
    }
    const MIME = {
        mp3: 'audio/mpeg',
        m4a: 'audio/mp4',
        aac: 'audio/aac',
        wav: 'audio/wav',
        ogg: 'audio/ogg',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        webp: 'image/webp',
        json: 'application/json'
    };
    async function unzip(file) {
        const buf = new Uint8Array(await file.arrayBuffer()),
            dv = new DataView(buf.buffer),
            dec = new TextDecoder(),
            out = [];
        let e = buf.length - 22;
        while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
        if (e < 0) throw new Error('no es un zip');
        const n = dv.getUint16(e + 10, true);
        let c = dv.getUint32(e + 16, true);
        for (let k = 0; k < n; k++) {
            if (dv.getUint32(c, true) !== 0x02014b50) throw new Error('zip dañado');
            const meth = dv.getUint16(c + 10, true),
                size = dv.getUint32(c + 20, true),
                nl = dv.getUint16(c + 28, true),
                xl = dv.getUint16(c + 30, true),
                cl = dv.getUint16(c + 32, true),
                lo = dv.getUint32(c + 42, true);
            const name = dec.decode(buf.subarray(c + 46, c + 46 + nl)).replace(/\\/g, '/');
            c += 46 + nl + xl + cl;
            if (name.endsWith('/') || /(^|\/)(__MACOSX|\.)/.test(name)) continue;
            const s = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
            let data = buf.subarray(s, s + size);
            if (meth === 8) data = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
            else if (meth !== 0) throw new Error('compresión no compatible');
            const ext = (name.split('.').pop() || '').toLowerCase();
            out.push(new File([data], name, {
                type: MIME[ext] || ''
            }));
        }
        return out;
    }
    const dataURL = f => new Promise(r => {
        const x = new FileReader();
        x.onload = () => r(x.result);
        x.onerror = () => r('');
        x.readAsDataURL(f)
    });
    async function importFiles(input) {
        const files = [];
        for (const f of input) {
            if (/\.zip$/i.test(f.name) || f.type === 'application/zip') {
                toast('Abriendo ' + f.name + '…', 60000);
                try {
                    files.push(...await unzip(f))
                } catch (e) {
                    toast('No pude abrir ' + f.name + ': usa el zip que genera el botón', 4500);
                    return
                }
            } else files.push(f)
        }
        const imgs = new Map(files.filter(f => /^image\//.test(f.type)).map(f => [f.name, f]));
        const metas = new Map();
        let added = 0,
            dup = 0;
        for (const f of files)
            if (/\.json$/i.test(f.name)) {
                try {
                    const arr = JSON.parse(await f.text());
                    for (const m of (Array.isArray(arr) ? arr : [])) {
                        if (m.archivo) metas.set(m.archivo, m);
                        if (m.id) metas.set(String(m.id), m)
                    }
                } catch (e) {
                    toast('No pude leer ' + f.name)
                }
            }
        const audios = [...files].filter(f => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|wav|ogg)$/i.test(f.name));
        if (!audios.length) {
            toast(metas.size ? 'Elige también los archivos de audio' : 'No hay audios en lo que elegiste');
            return
        }
        try {
            await navigator.storage?.persist?.()
        } catch (e) {}
        for (const f of audios) {
            const base = f.name.replace(/\.[^.]+$/, ''),
                parts = base.split(' - '),
                idm = base.match(/(\d{15,})$/);
            if (idm && parts.length > 1) parts.pop();
            const m = metas.get(f.name) || (idm && metas.get(idm[1])) || {};
            const id = String(m.id || (idm && idm[1]) || base);
            /* Si ya estaba, se sustituye por la versión nueva (mismo sitio en la lista) */
            const previo = tracks.find(t => t.id === id);
            const blob = new Blob([await f.arrayBuffer()], {
                type: f.type || (/\.m4a$/i.test(f.name) ? 'audio/mp4' : 'audio/mpeg')
            });
            const t = {
                id,
                title: m.titulo || (parts.length > 1 ? parts.slice(1).join(' - ') : base),
                author: m.autor || (parts.length > 1 ? parts[0] : ''),
                duration: +m.duracion || 0,
                coverData: '',
                blob,
                added: previo ? previo.added : Date.now() + added
            };
            if (!t.duration) t.duration = await probe(blob);
            if (m.portada_archivo && imgs.has(m.portada_archivo)) t.coverData = await dataURL(imgs.get(m.portada_archivo));
            else if (m.portada) t.coverData = await toData(m.portada);
            if (!t.coverData && previo) t.coverData = previo.coverData;
            if (previo) {
                tracks[tracks.indexOf(previo)] = t;
                arts.delete(id);
                /* Si es el que está cargado y en pausa, carga ya la versión nueva */
                if (st.cur === id && au.paused) {
                    const pos = au.currentTime;
                    if (curUrl) URL.revokeObjectURL(curUrl);
                    curUrl = URL.createObjectURL(blob);
                    au.src = curUrl;
                    try { au.currentTime = pos } catch (e) {}
                }
            } else tracks.push(t);
            if (db) try {
                await tx('readwrite', s => s.put(t))
            } catch (e) {
                db = null;
                toast('No se pudo guardar: durarán hasta cerrar la app', 4000)
            }
            if (previo) dup++;
            else added++;
            toast(`Importando ${added + dup} de ${audios.length}…`, 60000);
        }
        st.order = [];
        render();
        ui();
        toast(`${added} audio${added!==1?'s':''} añadido${added!==1?'s':''}` + (dup ? ` · ${dup} actualizado${dup>1?'s':''}` : ''));
    }
    async function remove(id) {
        tracks = tracks.filter(t => t.id !== id);
        arts.delete(id);
        if (db) try {
            await tx('readwrite', s => s.delete(id))
        } catch (e) {}
        if (st.cur === id) {
            au.pause();
            au.removeAttribute('src');
            st.cur = null;
            save()
        }
        st.order = [];
        render();
        ui()
    }
    
    /* menú */
    const menu = $('#menu'),
        veil = $('#veil');
    
    function openMenu() {
        menu.classList.add('show');
        veil.classList.add('show');
        menu.setAttribute('aria-hidden', 'false');
        $('#menuBtn').setAttribute('aria-expanded', 'true')
    }
    
    function closeMenu() {
        menu.classList.remove('show');
        veil.classList.remove('show');
        menu.setAttribute('aria-hidden', 'true');
        $('#menuBtn').setAttribute('aria-expanded', 'false')
    }
    $('#menuBtn').onclick = openMenu;
    veil.onclick = closeMenu;
    let my = null;
    menu.addEventListener('touchstart', e => {
        my = e.touches[0].clientY
    }, {
        passive: true
    });
    menu.addEventListener('touchend', e => {
        if (my !== null && e.changedTouches[0].clientY - my > 80) closeMenu();
        my = null
    });
    $('#impBtn').onclick = () => {
        $('#file').click()
    };
    $('#file').onchange = e => {
        const f = [...e.target.files];
        e.target.value = '';
        closeMenu();
        if (f.length) importFiles(f)
    };
    $('#helpBtn').onclick = e => {
        const h = $('#help');
        h.hidden = !h.hidden;
        e.currentTarget.setAttribute('aria-expanded', !h.hidden)
    };
    
    $('#findBtn').onclick = () => {
        const s = $('#search');
        s.classList.toggle('show');
        if (s.classList.contains('show')) {
            $('#q').focus();
            s.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            })
        }
        else {
            $('#q').value = '';
            st.q = '';
            render()
        }
    };
    $('#q').oninput = e => {
        st.q = e.target.value;
        render()
    };
    /* Botones X: primer toque pide confirmación (Quitar), segundo toque ejecuta */
    function confirmar(boton, accion) {
        if (boton.classList.contains('sure')) {
            clearTimeout(boton._t);
            boton.classList.remove('sure');
            boton.innerHTML = X_ICON;
            accion();
            return
        }
        boton.classList.add('sure');
        boton.textContent = 'Quitar';
        boton._t = setTimeout(() => {
            boton.classList.remove('sure');
            boton.innerHTML = X_ICON
        }, 3000)
    }

    /* Quitar el audio actual: si estaba sonando, pasa al siguiente */
    /* Animación de borrado: la fila sale hacia la derecha y se pliega */
    function animarFila(id) {
        return new Promise(fin => {
            const fila = [...document.querySelectorAll('.row')].find(r => r.dataset.id === id);
            if (!fila || matchMedia('(prefers-reduced-motion: reduce)').matches) return fin();
            fila.style.height = fila.offsetHeight + 'px';
            fila.offsetHeight;
            fila.classList.add('saliendo');
            setTimeout(() => fila.classList.add('plegada'), 220);
            setTimeout(fin, 440)
        })
    }

    /* Animación del reproductor: el audio actual sale y entra el siguiente */
    function animarReproductor() {
        return new Promise(fin => {
            const np = document.querySelector('.np');
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) return fin();
            np.classList.add('fuera');
            setTimeout(() => {
                fin();
                requestAnimationFrame(() => np.classList.remove('fuera'))
            }, 260)
        })
    }

    $('#pDel').onclick = () => confirmar($('#pDel'), async () => {
        const id = st.cur;
        if (!id) return;
        await Promise.all([animarReproductor(), animarFila(id)]);
        if (!au.paused && tracks.length > 1) step(1);
        remove(id)
    });

    $('#list').addEventListener('click', e => {
        const d = e.target.closest('[data-del]');
        if (d) {
            e.stopPropagation();
            confirmar(d, async () => {
                await animarFila(d.dataset.del);
                remove(d.dataset.del)
            });
            return
        }
        const r = e.target.closest('.row');
        if (!r) return;
        if (r.dataset.id === st.cur) {
            toggle();
            return
        }
        buildOrder(r.dataset.id);
        play(r.dataset.id)
    });
    $('#list').addEventListener('keydown', e => {
        if (e.key === 'Enter' && e.target.classList.contains('row')) e.target.click()
    });
    $('#shuf').onclick = () => {
        st.shuffle = !st.shuffle;
        buildOrder(st.cur);
        save();
        ui();
        toast(st.shuffle ? 'Aleatorio activado' : 'Aleatorio desactivado', 1400)
    };
    $('#rep').onclick = () => {
        st.repeat = {
            all: 'one',
            one: 'off',
            off: 'all'
        } [st.repeat];
        save();
        ui();
        toast({
            all: 'Repetir lista',
            one: 'Repetir este audio',
            off: 'Sin repetir'
        } [st.repeat], 1400)
    };
    $('#play').onclick = $('#mPlay').onclick = toggle;
    $('#next').onclick = $('#mNext').onclick = () => step(1);
    $('#prev').onclick = prev;
    const sk = $('#seek');
    sk.addEventListener('input', () => {
        seeking = true;
        const d = au.duration || 0;
        sk.style.setProperty('--p', sk.value / 10 + '%');
        $('#tCur').textContent = fmt(sk.value / 1000 * d)
    });
    sk.addEventListener('change', () => {
        const d = au.duration || 0;
        if (d) au.currentTime = sk.value / 1000 * d;
        seeking = false
    });
    document.addEventListener('keydown', e => {
        if (e.target.tagName === 'INPUT') return;
        if (e.code === 'Space') {
            e.preventDefault();
            toggle()
        }
        if (e.key === 'Escape') closeMenu()
    });
    
    (async () => {
        try {
            db = await openDB();
            tracks = ((await tx('readonly', s => s.getAll())) || []).sort((a, b) => a.added - b.added)
        } catch (e) {
            db = null;
            toast('Este navegador no deja guardar: los audios durarán hasta cerrar la app', 4500)
        }
        if (st.cur && byId(st.cur)) {
            const t = byId(st.cur);
            curUrl = URL.createObjectURL(t.blob);
            au.src = curUrl;
            setMeta(t)
        } else st.cur = null;
        render();
        ui();
        if (document.fonts) document.fonts.ready.then(() => {
            arts.clear();
            render();
            ui()
        });
        if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
    })();
})();
