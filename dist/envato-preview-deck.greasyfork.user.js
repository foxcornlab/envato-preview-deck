// ==UserScript==
// @name         Envato Preview Deck — Audio Downloads & MP3
// @namespace    http://tampermonkey.net/
// @version      4.6.0
// @author       foxcornlab (based on Agent-045’s original script)
// @homepageURL  https://github.com/foxcornlab/envato-preview-deck
// @supportURL   https://github.com/foxcornlab/envato-preview-deck/issues
// @description  A colourful preview deck: download original audio or convert the loaded preview to MP3 locally.
// @match        https://app.envato.com/*
// @match        https://elements.envato.com/*
// @require      https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js#sha256=FdKF4lh7O9v9GKaN5s4HzAdPdICoLDgV2i3Bw0jsbfQ=
// @run-at       document-idle
// @sandbox      DOM
// @noframes
// @grant        GM_download
// @grant        GM_xmlhttpRequest
// @connect      public-assets.content-platform.envatousercontent.com
// @license      CC-BY-NC-SA-4.0
// ==/UserScript==

;(function envatoPreviewDeckV46() {
    'use strict';
    const ID = 'tm-envato-preview-downloader';
    if (document.getElementById(ID)) return;
    let deckBusy = false, selectedTrack = null, pendingTrack = null, minimized = false;
    const host = document.createElement('div');
    host.id = ID;
    host.setAttribute('data-version', '4.6.0');
    console.info('[Envato Preview Deck] Starting v4.6.0');
    host.style.cssText = 'position:fixed;right:20px;bottom:24px;z-index:2147483647;max-width:calc(100vw - 24px);';
    const root = host.attachShadow({mode:'open'});
    root.innerHTML = `
    <style>
    :host{all:initial;color-scheme:light}*{box-sizing:border-box}
    .deck{--ink:#20221e;--paper:#f4f0e4;--acid:#d6f46a;--coral:#ff795e;width:340px;max-width:calc(100vw - 24px);color:var(--ink);background:var(--paper);border:2px solid var(--ink);border-radius:22px;box-shadow:5px 6px 0 var(--ink);overflow:hidden;font:14px/1.4 'Avenir Next','Trebuchet MS',sans-serif}
    header{display:flex;align-items:center;gap:8px;padding:13px 17px 10px;border-bottom:1px solid #20221e25}
    .dot{width:8px;height:8px;border-radius:50%;background:var(--coral);box-shadow:0 0 0 4px #ff795e20}
    .eyebrow{font:bold 10px/1.2 'Courier New',monospace;letter-spacing:2px;flex:1}
    button{font:inherit;cursor:pointer;color:inherit}button:focus-visible,.repo-link:focus-visible{outline:3px solid #285ccf;outline-offset:3px}
    .repo-link{display:inline-flex;align-items:center;justify-content:center;width:25px;height:25px;color:var(--ink);border-radius:50%;transition:background .15s}.repo-link:hover{background:#20221e12}.repo-link svg{width:16px;height:16px;fill:currentColor}
    .toggle{border:1px solid #20221e40;border-radius:50%;background:transparent;width:25px;height:25px;font-size:17px;line-height:1}
    .body{padding:18px}.hero{display:flex;gap:17px;align-items:center;margin-bottom:16px}
    .disc{width:76px;height:76px;flex-shrink:0;border-radius:50%;background:repeating-radial-gradient(circle,#252722 0 2px,#3a3c34 3px 4px);position:relative;box-shadow:0 3px 0 #0002;animation:spin 6s linear infinite;animation-play-state:paused}
    .playing .disc{animation-play-state:running}.disc:before{content:'B';display:grid;place-items:center;position:absolute;inset:22px;border-radius:50%;background:var(--coral);font:italic bold 20px Georgia,serif}.disc:after{content:'';position:absolute;inset:35px;border-radius:50%;background:var(--paper)}
    h2{font:italic bold 36px/.96 Georgia,'Times New Roman',serif;letter-spacing:-1.8px;margin:0 0 8px}.sub{font-size:11px;opacity:.7}
    [hidden]{display:none!important}.intro-screen{padding:14px 0 10px;border-top:1px solid #20221e25}.intro-step{display:inline-block;background:var(--acid);border:1px solid var(--ink);border-radius:4px;padding:4px 7px;font:bold 10px 'Courier New',monospace;letter-spacing:1px;transform:rotate(-2deg)}.intro-title{font:bold 25px/1.18 Georgia,serif;letter-spacing:-.5px;margin:17px 0 10px}.intro-hint{font-size:12px;line-height:1.6;color:#52554b;margin:0}.filename{font:10px/1.5 'Courier New',monospace;overflow-wrap:anywhere;margin:0 0 14px;color:#52554b}
    .meta{display:flex;align-items:center;gap:6px;margin-bottom:8px}.badge{border:1px solid var(--ink);border-radius:4px;padding:3px 6px;font:bold 10px 'Courier New',monospace}.badge.acid{background:var(--acid);transform:rotate(-3deg)}
    .track{font-size:13px;font-weight:700;white-space:normal;overflow-wrap:anywhere;margin:0 0 15px;color:#52554b;min-height:17px}
    .actions{display:grid;grid-template-columns:1fr 1.2fr;gap:8px}.action{border:1.5px solid var(--ink);border-radius:10px;padding:12px 8px;text-align:left;transition:transform .15s,box-shadow .15s;background:transparent}.action strong{display:block;font-size:13px}.action small{display:block;font:10px 'Courier New',monospace;margin-top:4px}.action.primary{background:var(--coral);box-shadow:2px 3px 0 var(--ink)}.action:hover:enabled{transform:translateY(-2px);box-shadow:2px 4px 0 var(--ink)}.action:active:enabled{transform:translateY(1px);box-shadow:none}.action:disabled{opacity:.5;cursor:wait}
    .meter{height:5px;background:#20221e15;border-radius:4px;margin-top:16px;overflow:hidden}.fill{height:100%;width:0;background:var(--ink);transition:width .15s}
    .status{font-size:11px;line-height:1.5;min-height:33px;margin:9px 0 0;overflow-wrap:anywhere}.error .status{color:#a12c18}
    footer{display:flex;justify-content:space-between;background:var(--acid);padding:8px 17px;font:9px 'Courier New',monospace;letter-spacing:.8px;border-top:1px solid var(--ink)}
    .mini .body,.mini footer{display:none}.mini{width:220px}.mini header{border:0;padding:12px 14px}
    @keyframes spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}
    </style>
    <section class="deck" aria-label="Envato audio preview downloader">
      <header><span class="dot" aria-hidden="true"></span><span class="eyebrow">SIDE B / PREVIEW DECK</span><a class="repo-link" href="https://github.com/foxcornlab/envato-preview-deck" target="_blank" rel="noopener noreferrer" aria-label="Open Envato Preview Deck on GitHub" title="View source on GitHub"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .75a11.25 11.25 0 0 0-3.558 21.922c.562.105.768-.244.768-.542 0-.267-.01-.974-.015-1.912-3.13.68-3.791-1.508-3.791-1.508-.512-1.3-1.25-1.646-1.25-1.646-1.023-.7.077-.686.077-.686 1.13.08 1.724 1.16 1.724 1.16 1.006 1.724 2.64 1.226 3.282.937.103-.729.394-1.226.716-1.508-2.498-.284-5.124-1.249-5.124-5.56 0-1.228.44-2.232 1.16-3.02-.117-.284-.503-1.429.11-2.978 0 0 .945-.302 3.094 1.153A10.8 10.8 0 0 1 12 6.184c.956.004 1.919.13 2.819.379 2.148-1.455 3.091-1.153 3.091-1.153.615 1.549.229 2.694.113 2.978.722.788 1.158 1.792 1.158 3.02 0 4.322-2.63 5.272-5.136 5.55.404.35.764 1.04.764 2.096 0 1.513-.014 2.733-.014 3.105 0 .3.203.652.774.541A11.252 11.252 0 0 0 12 .75Z"/></svg></a><button class="toggle" type="button" aria-label="Minimize preview deck" aria-expanded="true">−</button></header>
      <div class="body">
        <div class="hero"><div class="disc" aria-hidden="true"></div><div><h2>Good tracks.<br>On tap.</h2><div class="sub">Your little audio take-away.</div></div></div>
        <div class="intro-screen" role="status" aria-live="polite"><span class="intro-step">01 / PRESS PLAY</span><p class="intro-title">Play the required song to start download.</p><p class="intro-hint">Choose the exact song or version on Envato. Your download options will appear here.</p></div>
        <div class="download-screen" hidden>
        <div class="meta"><span class="badge format">NO AUDIO</span><span class="badge acid">MP3 · 192 KBPS</span></div>
        <p class="track">No song selected</p><p class="selection-detail" style="font-size:11px;margin:-8px 0 14px;overflow-wrap:anywhere"></p>
        <div class="actions"><button class="action original" type="button"><strong>↓ Original</strong><small>AS PLAYED</small></button><button class="action primary convert" type="button"><strong>↗ Convert to MP3</strong><small>ENCODE + DOWNLOAD</small></button></div>
        <div class="meter" role="progressbar" aria-label="Conversion progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="fill"></div></div>
        <p class="status" role="status" aria-live="polite">Ready to download.</p>
        </div>
      </div>
      <footer><span>LOCAL CONVERSION</span><span>PREVIEW AUDIO ONLY / 4.6.0</span></footer>
    </section>`;
    document.body.append(host);
    const $ = selector => root.querySelector(selector);
    const deck = $('.deck'), status = $('.status'), original = $('.original'), convert = $('.convert');
    function message(text, error = false) { status.textContent = text; deck.classList.toggle('error', error); }
    function progress(value) { $('.fill').style.width = `${value}%`; $('.meter').setAttribute('aria-valuenow', String(value)); }
    function setBusy(value) { deckBusy = value; refresh(); }
    $('.toggle').addEventListener('click', () => {
        minimized = !minimized; deck.classList.toggle('mini', minimized);
        $('.toggle').textContent = minimized ? '+' : '−';
        $('.toggle').setAttribute('aria-expanded', String(!minimized));
        $('.toggle').setAttribute('aria-label', minimized ? 'Expand preview deck' : 'Minimize preview deck');
    });
    function source(audio) {
        const raw = audio.getAttribute('src') || audio.querySelector('source[src]')?.getAttribute('src') || audio.currentSrc || '';
        return raw ? new URL(raw, location.href).href : '';
    }
    function safeFilename(title) {
        // Preserve spaces, case and Unicode; replace only invalid filename characters.
        const safe = title.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/[. ]+$/, '').trim();
        if (!safe) throw new Error('This song has no usable title.');
        return safe;
    }
    function identifyControl(control) {
        const card = control.closest('[data-testid="audio-card-grid"], [data-testid="audio-card"], [data-cy="item-card"]');
        let title, itemId, variant = '', author = '';
        if (card) {
            const link = card.querySelector('[data-cy="item-detail-link"], [data-testid="title-link"], [data-testid="audio-card-attribution"] a');
            title = link?.textContent?.trim();
            itemId = link?.getAttribute('data-analytics-item_id') || link?.getAttribute('href');
            author = link?.getAttribute('data-analytics-item_author') || '';
        } else {
            // A detail player can have several versions of the same song.
            const hero = control.closest('[data-cy="idp-preview-hero"]');
            if (!hero) return null;
            const titleNode = document.querySelector('[data-cy="idp-title"]');
            const authorNode = document.querySelector('[data-cy="idp-author-link"]');
            title = titleNode?.textContent?.trim();
            itemId = authorNode?.getAttribute('data-analytics-item_id') || location.pathname;
            author = authorNode?.textContent?.trim() || '';
            // Smallest row containing this play control and one waveform identifies the version.
            for (let row = control; row && hero.contains(row); row = row.parentElement) {
                const waves = row.querySelectorAll('[aria-label^="Waveform for "]');
                if (waves.length === 1) { variant = waves[0].getAttribute('aria-label').replace(/^Waveform for /, '').trim(); break; }
                if (waves.length > 1) break;
            }
            if (!variant) return null; // Do not guess which version is selected.
        }
        if (!title || !itemId) return null;
        return {title, author, variant, key: `${itemId}|${variant}`, control};
    }
    function stageSelection(event) {
        if (!(event.target instanceof Element)) return;
        const control = event.target.closest('button, [role="button"], [data-selection-play]');
        if (!control) return;
        const isPlay = /^Play$/i.test(control.getAttribute('aria-label') || '');
        const isWave = !!control.querySelector('[aria-label^="Waveform for "]');
        if (!isPlay && !isWave) return;
        const candidate = identifyControl(control);
        if (!candidate) return;
        pendingTrack = {...candidate, started:Date.now(), isWave,
            previous: selectedTrack,
            before: new Set([...document.querySelectorAll('audio')].map(source))};
        selectedTrack = null;
        if (!deckBusy) message(`Selecting “${candidate.title}”… wait for playback.`);
        refresh();
    }
    document.addEventListener('click', stageSelection, true);
    document.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') stageSelection(event);
    }, true);
    function confirmSelection() {
        if (!pendingTrack) return;
        if (Date.now() - pendingTrack.started > 15000) { pendingTrack = null; return; }
        const playing = [...document.querySelectorAll('audio')].filter(a => !a.paused && a.readyState >= 2 && source(a) && a.currentSrc === source(a));
        if (playing.length !== 1) return;
        const audio = playing[0], url = source(audio), p = pendingTrack;
        const controlPlaying = /^Pause$/i.test(p.control.getAttribute('aria-label') || '');
        const sameKnownTrack = p.previous?.key === p.key && p.previous.url === url;
        const changedSource = !p.before.has(url);
        // Bind only an explicitly chosen row after playback has actually settled.
        if (p.playedUrl !== url && !(p.isWave && sameKnownTrack)) return;
        if (!controlPlaying && !(p.isWave && (changedSource || sameKnownTrack))) return;
        selectedTrack = {title:p.title, author:p.author, variant:p.variant, key:p.key, audio, url};
        pendingTrack = null;
        if (!deckBusy) message(`Selected: ${selectedTrack.title}. Download buttons use this exact audio.`);
    }
    document.addEventListener('playing', event => {
        if (pendingTrack && event.target instanceof HTMLAudioElement) pendingTrack.playedUrl = source(event.target);
        setTimeout(refresh, 0);
    }, true);
    function getInfo() {
        if (!selectedTrack || pendingTrack) throw new Error('Press Play on the exact song or version you want first.');
        const {audio, title} = selectedTrack;
        if (!audio.isConnected || source(audio) !== selectedTrack.url || audio.currentSrc !== selectedTrack.url) {
            selectedTrack = null;
            throw new Error('The player changed songs. Press Play on your chosen song again.');
        }
        const url = new URL(selectedTrack.url);
        if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) throw new Error('This streaming/blob preview cannot be saved by this version.');
        const match = url.pathname.match(/\.(mp3|m4a|aac|wav|ogg|oga|opus|webm|flac)$/i);
        if (!match) throw new Error('The preview format could not be identified.');
        const extension = match[1].toLowerCase();
        const basename = safeFilename(selectedTrack.variant || title);
        return {...selectedTrack, extension, basename, name:`${basename}.${extension}`};
    }
    function refresh() {
        if (!host.isConnected) document.body.append(host);
        confirmSelection();
        try {
            const info = getInfo();
            $('.intro-screen').hidden = true;
            $('.download-screen').hidden = false;
            deck.classList.toggle('playing', !info.audio.paused);
            $('.format').textContent = info.extension.toUpperCase();
            $('.track').textContent = info.title;
            $('.track').title = info.title;
            $('.selection-detail').textContent = [info.author, info.variant ? `Version: ${info.variant}` : 'Selected song'].filter(Boolean).join(' · ');
            original.disabled = deckBusy; convert.disabled = deckBusy;
        } catch {
            $('.intro-screen').hidden = deckBusy;
            $('.download-screen').hidden = !deckBusy;
            $('.intro-hint').textContent = pendingTrack
                ? `Loading ${pendingTrack.variant || pendingTrack.title}… your options will appear when playback starts.`
                : 'Choose the exact song or version on Envato. Your download options will appear here.';
            deck.classList.remove('playing'); $('.format').textContent = pendingTrack ? 'SELECTING' : 'PICK A SONG';
            $('.track').textContent = pendingTrack?.title || 'No song selected';
            $('.selection-detail').textContent = pendingTrack?.variant || 'Press Play on the exact row you want to download.';
            original.disabled = true; convert.disabled = true;
        }
    }
    setInterval(refresh, 300); refresh();
    function downloadOriginal(info) {
        return new Promise((resolve, reject) => GM_download({
            url: info.url, name: info.name, saveAs:true, timeout:120000,
            onload:resolve,
            onerror:e => reject(new Error(`Download failed (${e?.error || 'unknown'}). Check Tampermonkey download permissions.`)),
            ontimeout:() => reject(new Error('Download timed out. Replay the track and try again.'))
        }));
    }
    async function fetchPreview(url) {
        // Prefer normal CORS; use Tampermonkey only for the verified Envato asset host.
        try {
            const response = await fetch(url, {credentials:'omit', signal:AbortSignal.timeout(60000)});
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const bytes = await response.arrayBuffer();
            if (!bytes.byteLength) throw new Error('Empty audio response.');
            return bytes;
        } catch (error) {
            if (new URL(url).hostname !== 'public-assets.content-platform.envatousercontent.com') throw error;
            return new Promise((resolve, reject) => GM_xmlhttpRequest({
                method:'GET', url, responseType:'arraybuffer', anonymous:true, timeout:60000,
                onload:r => r.status >= 200 && r.status < 300 && r.response?.byteLength
                    ? resolve(r.response) : reject(new Error(`Preview request failed (HTTP ${r.status}). Replay the track.`)),
                onerror:() => reject(new Error('Preview request failed. Check Tampermonkey site access.')),
                ontimeout:() => reject(new Error('Preview request timed out.'))
            }));
        }
    }
    function getBundledEncoder() {
        if (typeof lamejs === 'undefined') throw new Error('MP3 encoder did not load. Reinstall the script and reload Envato.');
        return lamejs;
    }
    function pcm16(input) {
        const output = new Int16Array(input.length);
        for (let i = 0; i < input.length; i++) {
            const value = Math.max(-1, Math.min(1, input[i]));
            output[i] = Math.round(value < 0 ? value * 32768 : value * 32767);
        }
        return output;
    }
    async function encodeMp3(buffer, onProgress) {
        const lamejs = getBundledEncoder();
        const channels = buffer.numberOfChannels;
        if (channels < 1 || channels > 2) throw new Error('Only mono and stereo previews are supported.');
        const encoder = new lamejs.Mp3Encoder(channels, buffer.sampleRate, 192);
        const left = buffer.getChannelData(0);
        const right = channels === 2 ? buffer.getChannelData(1) : null;
        const chunks = [];
        for (let offset = 0, blocks = 0; offset < buffer.length; offset += 1152, blocks++) {
            const l = pcm16(left.subarray(offset, offset + 1152));
            const encoded = right ? encoder.encodeBuffer(l, pcm16(right.subarray(offset, offset + 1152))) : encoder.encodeBuffer(l);
            if (encoded.length) chunks.push(new Int8Array(encoded));
            if (blocks % 40 === 0) {
                onProgress(Math.round(offset / buffer.length * 100));
                await new Promise(resolve => setTimeout(resolve, 0));
            }
        }
        const tail = encoder.flush();
        if (tail.length) chunks.push(new Int8Array(tail));
        onProgress(100);
        return new Blob(chunks, {type:'audio/mpeg'});
    }
    function saveBlob(blob, name) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url; link.download = name; link.style.display = 'none';
        document.body.append(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
    async function run(mode) {
        if (deckBusy) return;
        setBusy(true); progress(0);
        try {
            const info = getInfo(); // Snapshot this track before any asynchronous work.
            if (mode === 'original') {
                message(`Downloading original ${info.extension.toUpperCase()} preview…`);
                await downloadOriginal(info); progress(100); message('Original preview saved. Ready for another spin.');
            } else {
                message('Fetching preview audio…');
                const bytes = await fetchPreview(info.url); progress(10);
                message('Decoding audio at 44.1 kHz…');
                // decodeAudioData resamples to this context's sample rate.
                const decoder = new OfflineAudioContext(2, 1, 44100);
                const decoded = await decoder.decodeAudioData(bytes); progress(20);
                const blob = await encodeMp3(decoded, value => {
                    progress(20 + value * .8); message(`Making your MP3 · ${value}% · 192 kbps`);
                });
                saveBlob(blob, `${info.basename}.mp3`);
                message(`MP3 ready: ${info.basename}.mp3 — check your downloads.`);
            }
        } catch (error) {
            progress(0); message(error.message || 'Something went wrong. Replay the track and try again.', true);
        } finally { setBusy(false); }
    }
    original.addEventListener('click', () => run('original'));
    convert.addEventListener('click', () => run('mp3'));
})();
