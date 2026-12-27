// Editorial removal: exclude this artist from selectable songs.
function isRetainedCatalogArtist(credit) {
    return !String(credit || '').split(/\s*(?:,|\/|&|\+|×|\bfeat(?:uring)?\.?|\bft\.?|\bwith\b)\s*/i)
        .some(name => name.trim().toLowerCase() === 'alice ivy');
}
const localAudio = document.getElementById('radioStream');

    let persistentController = null;
    try {
        if (window.self !== window.top && window.top.NDPlayer?.audio) {
            persistentController = window.top.NDPlayer;
        }
    } catch (_) {}

    const audio = persistentController?.audio || localAudio;

    if (!persistentController && localAudio) {
        window.ND_SHARED_AUDIO = localAudio;
    }

    // A framed homepage must never own a second live stream. Safari begins
    // resolving <source> elements before scripts run, so explicitly neutralize
    // the local audio element as soon as we attach to the parent's player.
    if (persistentController && localAudio && localAudio !== audio) {
        try {
            localAudio.pause();
            localAudio.removeAttribute('src');
            localAudio.querySelectorAll('source').forEach(source => source.removeAttribute('src'));
            localAudio.load();
            localAudio.dataset.ndSuppressedAudio = 'true';
        } catch (_) {}
    }

    const playPauseBtn = document.getElementById('playPauseBtn');
    const volumeSlider = document.getElementById('volumeSlider');
    const statusText = document.getElementById('statusText');
    const songTitle = document.getElementById('songTitle');
    const artistName = document.getElementById('artistName');
    const artistProfileBtn = document.getElementById('artistProfileBtn');

    let artistProfileLookupPromise = null;
    let artistProfileRequestId = 0;
    let homepagePlayPending = false;

    // Connecting progress bar (Riley Dec 15 2026). Honest progress only:
    // a live stream has no total and iOS Safari exposes no percentage,
    // so the bar advances on real signals (loadstart, progress with
    // buffered seconds, canplay) and eases toward 90 between signals so
    // it never looks hung. It reaches 100 only on 'playing', then hides.
    // Failure resets it; it never sits full or stuck.
    const connectBar = document.getElementById('connectBar');
    const connectBarFill = document.getElementById('connectBarFill');
    const connectBarState = { pct: 0, timer: null, active: false, bound: new WeakSet() };
    function connectBarRender() {
        if (!connectBar || !connectBarFill) return;
        connectBarFill.style.width = connectBarState.pct.toFixed(1) + '%';
        connectBar.classList.toggle('is-active', connectBarState.active);
        connectBar.setAttribute('aria-hidden', connectBarState.active ? 'false' : 'true');
    }
    function connectBarAdvance(target) {
        if (!connectBarState.active) return;
        connectBarState.pct = Math.max(connectBarState.pct, Math.min(target, 92));
        connectBarRender();
    }
    function connectBarStart(targetAudio) {
        if (!connectBar) return;
        connectBarState.active = true;
        connectBarState.pct = Math.max(connectBarState.pct, 8);
        connectBarBind(targetAudio);
        connectBarBind(audio);
        if (connectBarState.timer) clearInterval(connectBarState.timer);
        connectBarState.timer = setInterval(() => {
            // Ease toward 88: visible motion even if iOS fires no
            // progress events, slowing as it nears the cap.
            const gap = 88 - connectBarState.pct;
            if (gap > 0.2) { connectBarState.pct += Math.max(0.35, gap * 0.045); connectBarRender(); }
        }, 160);
        connectBarRender();
    }
    function connectBarStop(complete) {
        if (connectBarState.timer) { clearInterval(connectBarState.timer); connectBarState.timer = null; }
        if (!connectBar) return;
        if (complete && connectBarState.active) {
            connectBarState.pct = 100;
            connectBarRender();
            setTimeout(() => {
                connectBarState.active = false; connectBarState.pct = 0; connectBarRender();
            }, 450);
        } else {
            connectBarState.active = false; connectBarState.pct = 0; connectBarRender();
        }
    }
    function connectBarBind(el) {
        if (!el || connectBarState.bound.has(el)) return;
        connectBarState.bound.add(el);
        el.addEventListener('loadstart', () => connectBarAdvance(22));
        el.addEventListener('progress', () => {
            let buffered = 0;
            try {
                if (el.buffered && el.buffered.length) {
                    buffered = el.buffered.end(el.buffered.length - 1) - (el.currentTime || 0);
                }
            } catch (_) {}
            // Buffered seconds ahead are a real signal: ~6s ahead = near ready.
            connectBarAdvance(buffered > 0 ? 35 + Math.min(buffered, 6) / 6 * 50 : 40);
        });
        el.addEventListener('loadeddata', () => connectBarAdvance(65));
        el.addEventListener('canplay', () => connectBarAdvance(90));
        el.addEventListener('playing', () => connectBarStop(true));
        el.addEventListener('waiting', () => { if (!el.paused) connectBarStart(el); });
        el.addEventListener('pause', () => { if (!homepagePlayPending) connectBarStop(false); });
    }
    connectBarBind(audio);

    function normalizeArtistLookupName(value) {
        return String(value || '')
            .normalize('NFKD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[’‘]/g, "'")
            .replace(/\s+/g, ' ')
            .trim()
            .toLocaleLowerCase('en-CA');
    }

    function getPrimaryArtist(value) {
        const artist = String(value || '').trim();
        if (!artist) return '';
        return artist
            .split(/\s*\/\s*|\s+(?:feat\.?|ft\.?|featuring|with|x)\s+|,\s*|\s+&\s+/i)[0]
            .trim();
    }

    async function loadArtistProfileLookup() {
        if (!artistProfileLookupPromise) {
            artistProfileLookupPromise = fetch('/artist-profile-index.json', { cache: 'no-cache' })
                .then(response => {
                    if (!response.ok) throw new Error('Artist profile index unavailable');
                    return response.json();
                })
                .then(index => {
                    const lookup = new Map();
                    Object.entries(index || {}).forEach(([name, url]) => {
                        lookup.set(normalizeArtistLookupName(name), url);
                    });
                    return lookup;
                })
                .catch(error => {
                    console.log('Error loading artist profile index:', error);
                    artistProfileLookupPromise = null;
                    return new Map();
                });
        }
        return artistProfileLookupPromise;
    }

    async function updateArtistProfileLink(artist) {
        if (!artistProfileBtn) return;

        const requestId = ++artistProfileRequestId;
        artistProfileBtn.hidden = true;
        artistProfileBtn.removeAttribute('aria-label');

        const lookup = await loadArtistProfileLookup();
        if (requestId !== artistProfileRequestId) return;

        const fullArtist = String(artist || '').trim();
        // Resolve an exact act first, then each credited artist. Slash-separated
        // AzuraCast collaborations can list a Canadian artist in either position.
        const credits = [fullArtist, ...fullArtist.split(/\s*\/\s*|\s+(?:feat\.?|ft\.?|featuring|with|x)\s+|,\s*|\s+&\s+/i).map(name => name.trim()).filter(Boolean)];
        const matchedArtist = credits.find(name => lookup.has(normalizeArtistLookupName(name)));
        if (!matchedArtist) return;

        artistProfileBtn.href = lookup.get(normalizeArtistLookupName(matchedArtist));
        artistProfileBtn.setAttribute('aria-label', `Meet ${matchedArtist} on Northern Dial`);
        artistProfileBtn.hidden = false;
    }

    if (!persistentController) audio.volume = 0.7;
    if (persistentController && volumeSlider) {
        // audio.volume always reads 1 on iOS; ask the shell for the real level.
        const level = typeof persistentController.getVolume === 'function'
            ? persistentController.getVolume() : audio.volume;
        volumeSlider.value = Math.round(level * 100);
    }

    function updateMediaSession(title, artist) {
        // The parent persistent player owns lock-screen/media-session controls
        // while Home is displayed inside the listening shell.
        if (persistentController) return;
        if ('mediaSession' in navigator) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: title,
                artist: artist,
                album: 'Northern Dial Radio',
                artwork: [{ src: 'https://i.imgur.com/XIAPd0N.png', sizes: '512x512', type: 'image/png' }]
            });
            navigator.mediaSession.setActionHandler('play', () => audio.play());
            navigator.mediaSession.setActionHandler('pause', () => audio.pause());
        }
    }

    // The shell loads after this script top-level, so the controller
    // captured above is null on the homepage even though NDPlayer exists
    // by tap time. Look it up live so taps get the shell's self-healing
    // play (fresh-source retry) and iOS gain-node volume.
    function liveController() {
        if (persistentController) return persistentController;
        try {
            if (window.NDPlayer && window.NDPlayer.audio) return window.NDPlayer;
        } catch (_) {}
        return null;
    }

    // Fallback if the shell never loaded: same recovery, local element.
    async function localPlayWithRecovery() {
        const streamUrl = 'https://a10.asurahosting.com:7220/radio.mp3';
        const attempt = timeoutMs => new Promise((resolve, reject) => {
            let settled = false;
            const finish = (fn, value) => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                audio.removeEventListener('playing', onPlaying);
                audio.removeEventListener('error', onError);
                fn(value);
            };
            const onPlaying = () => finish(resolve);
            const onError = () => finish(reject, new Error('Stream error'));
            const timer = setTimeout(() => {
                if (!audio.paused && audio.readyState >= 2) finish(resolve);
                else finish(reject, new Error('Stream did not start'));
            }, timeoutMs);
            audio.addEventListener('playing', onPlaying);
            audio.addEventListener('error', onError);
            const playPromise = audio.play();
            if (playPromise && playPromise.catch) {
                playPromise.catch(error => finish(reject, error));
            }
            if (!audio.paused && audio.readyState >= 2) finish(resolve);
        });
        const resetSource = plain => {
            try { audio.pause(); } catch (_) {}
            if (plain) {
                // iOS Safari can reject the CORS-mode Icecast stream
                // outright while desktop plays fine; recover with a
                // plain non-CORS source, as before Dec 13.
                try { audio.removeAttribute('crossorigin'); } catch (_) {}
                try { audio.crossOrigin = null; } catch (_) {}
            }
            audio.src = streamUrl + '?nd=' + Date.now();
            audio.load();
        };
        if (audio.error || audio.networkState === 3) resetSource(false);
        try {
            await attempt(9000);
        } catch (_) {
            resetSource(true);
            try {
                await attempt(12000);
            } catch (_) {
                resetSource(true);
                await attempt(12000);
            }
        }
    }

    playPauseBtn.addEventListener('click', async function() {
        if (homepagePlayPending) return;

        const controller = liveController();
        const targetAudio = controller ? controller.audio : audio;
        try {
            if (targetAudio.paused || targetAudio.ended) {
                homepagePlayPending = true;

                // Make the first tap feel immediate while iOS opens the live stream.
                playPauseBtn.classList.add('playing');
                playPauseBtn.setAttribute('aria-busy', 'true');
                statusText.textContent = 'CONNECTING…';
                connectBarStart(targetAudio);

                if (controller) await controller.play();
                else await localPlayWithRecovery();
            } else {
                if (controller) controller.pause();
                else audio.pause();
            }
        } catch (_) {
            connectBarStop(false);
            statusText.textContent = 'TAP TO RETRY';
            playPauseBtn.classList.remove('playing');
        } finally {
            homepagePlayPending = false;
            playPauseBtn.removeAttribute('aria-busy');
            syncPlaybackUi();
        }
    });

    volumeSlider.addEventListener('input', function() {
        const value = this.value / 100;
        const controller = liveController();
        if (controller) controller.setVolume(value);
        else audio.volume = value;
    });


    function getTimeAgo(date) {
        const seconds = Math.floor((new Date() - date) / 1000);
        if (seconds < 60) return 'Just now';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    }

    function applySharedStationData(data) {
        if (!data) return;

        if (data.now_playing && data.now_playing.song) {
            const song = data.now_playing.song;
            const title = song.title || 'Unknown Track';
            const artist = song.artist || 'Unknown Artist';
            songTitle.textContent = title;
            artistName.textContent = artist;
            updateArtistProfileLink(artist);
            updateMediaSession(title, artist);
        }

        const recentlyPlayed = document.getElementById('recentlyPlayed');
        if (!recentlyPlayed) return;

        if (Array.isArray(data.song_history)) {
            recentlyPlayed.innerHTML = data.song_history.filter(item => isRetainedCatalogArtist(item.song?.artist)).map(item => {
                const song = item.song || {};
                const title = song.title || 'Unknown Track';
                const artist = song.artist || 'Unknown Artist';
                const art = song.art || '';
                const playedAt = new Date(item.played_at * 1000);
                const timeAgo = getTimeAgo(playedAt);

                return `
                <div class="nd-recent-row">
                    ${art ? `<img loading="lazy" decoding="async" src="${art}" alt="" width="50" height="50" class="nd-recent-art">` :
                    '<div class="nd-recent-art nd-recent-art-empty">♪</div>'}
                    <div class="nd-recent-meta" style="flex:1;min-width:0">
                        <div class="nd-recent-title">${title}</div>
                        <div class="nd-recent-artist">${artist}</div>
                    </div>
                    <div class="nd-recent-time">${timeAgo}</div>
                </div>`;
            }).join('');
        } else {
            recentlyPlayed.innerHTML = '<div class="nd-recent-empty">No history available</div>';
        }
    }

    document.addEventListener('nd:nowplaying', event => {
        applySharedStationData(event.detail);
    });

    // Current show for the player eyebrow, America/Toronto. Feature windows
    // match the Today on the Dial grid: five-song features about 20 minutes,
    // Throwback Hour 60, New Music Friday Fri-Sun noon and 11 PM,
    // Block Talk 5-Pack at midnight daily.
    function currentShowLabel(now = new Date()) {
        const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', hour: 'numeric', minute: 'numeric', hour12: false, weekday: 'short' }).formatToParts(now);
        let h = 0, m = 0, wd = '';
        parts.forEach(part => {
            if (part.type === 'hour') h = parseInt(part.value, 10) % 24;
            if (part.type === 'minute') m = parseInt(part.value, 10);
            if (part.type === 'weekday') wd = part.value;
        });
        const mins = h * 60 + m;
        const nmfDay = wd === 'Fri' || wd === 'Sat' || wd === 'Sun';
        const features = [
            [0, 20, 'BLOCK TALK 5-PACK'],
            [540, 560, 'COAST TO COAST FIVE'],
            [600, 620, 'INDIGENOUS FIVE'],
            [660, 680, 'FRENCH FIVE'],
            [780, 840, 'THROWBACK HOUR'],
            [900, 930, 'GARAGE HOUR'],
            [960, 980, "NORTHERN BARS: WHAT'S POPPING 5-PACK"],
            [1080, 1100, 'COAST TO COAST FIVE'],
            [1140, 1170, 'VELVET HOUR'],
            [1200, 1220, 'ARTIST 5-PACK']
        ];
        if (nmfDay && ((mins >= 720 && mins < 740) || (mins >= 1380 && mins < 1400))) return 'NEW MUSIC FRIDAY';
        const weekday = wd !== 'Sat' && wd !== 'Sun';
        const feature = features.find(([start, end, label]) => mins >= start && mins < end && (weekday || (label !== 'GARAGE HOUR' && label !== 'VELVET HOUR')));
        if (feature) return feature[2];
        if (mins >= 360 && mins < 600) return 'MORNING';
        if (mins >= 600 && mins < 840) return 'OPEN ROADS';
        if (mins >= 840 && mins < 1320) return 'NORTHERN BARS';
        if (mins >= 1320 || mins < 120) return 'AFTER HOURS';
        return '';
    }

    function syncPlaybackUi() {
        const playing = !audio.paused && !audio.ended;
        playPauseBtn.classList.toggle('playing', playing);
        if (!homepagePlayPending) {
            const show = currentShowLabel();
            statusText.textContent = playing ? (show ? `LIVE NOW \u00b7 ${show}` : 'LIVE NOW') : 'PAUSED';
        }
    }

    // Keep the eyebrow current as shows change, no reload needed.
    setInterval(syncPlaybackUi, 30000);

    audio.addEventListener('playing', function() {
        syncPlaybackUi();
        updateMediaSession(songTitle.textContent, artistName.textContent);
    });

    audio.addEventListener('pause', function() {
        if (!audio.ended) syncPlaybackUi();
    });

    audio.addEventListener('error', function() {
        if (homepagePlayPending) {
            statusText.textContent = 'CONNECTING…';
            return;
        }
        statusText.textContent = 'CONNECTION ERROR';
        playPauseBtn.classList.remove('playing');
    });

    syncPlaybackUi();

    let deferredPrompt;
    const installBanner = document.getElementById('installBanner');
    const installModal = document.getElementById('installModal');
    const installBtn = document.getElementById('installBtn');
    const dismissBtn = document.getElementById('dismissBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const installSteps = document.getElementById('installSteps');

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    const bannerDismissed = localStorage.getItem('installBannerDismissed');

    if (!isStandalone && !bannerDismissed) {
        setTimeout(() => installBanner.classList.add('show'), 3000);
    }

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
    });

    function getInstallInstructions() {
        const userAgent = navigator.userAgent.toLowerCase();
        const isIOS = /iphone|ipad|ipod/.test(userAgent);
        const isSafari = /safari/.test(userAgent) && !/chrome/.test(userAgent);
        const isAndroid = /android/.test(userAgent);

        if (isIOS || isSafari) {
            return `
                <div class="install-step"><div class="install-step-number">Step 1</div><div>Tap the Share button <strong>⎘</strong> in Safari</div></div>
                <div class="install-step"><div class="install-step-number">Step 2</div><div>Scroll down and tap <strong>"Add to Home Screen"</strong></div></div>
                <div class="install-step"><div class="install-step-number">Step 3</div><div>Tap <strong>"Add"</strong> in the top right</div></div>
                <div class="install-step"><div class="install-step-number">Step 4</div><div>Find Northern Dial on your home screen!</div></div>
            `;
        } else if (isAndroid) {
            return `
                <div class="install-step"><div class="install-step-number">Step 1</div><div>Tap the menu button <strong>⋮</strong> in Chrome</div></div>
                <div class="install-step"><div class="install-step-number">Step 2</div><div>Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong></div></div>
                <div class="install-step"><div class="install-step-number">Step 3</div><div>Tap <strong>"Install"</strong></div></div>
                <div class="install-step"><div class="install-step-number">Step 4</div><div>Northern Dial will appear on your home screen!</div></div>
            `;
        } else {
            return `<div class="install-step"><div class="install-step-number">Desktop</div><div>Look for an install icon <strong>⊕</strong> in your browser's address bar.</div></div>`;
        }
    }

    installBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            deferredPrompt = null;
            installBanner.classList.remove('show');
        } else {
            installSteps.innerHTML = getInstallInstructions();
            installModal.classList.add('show');
            installBanner.classList.remove('show');
        }
    });

    dismissBtn.addEventListener('click', () => {
        installBanner.classList.remove('show');
        localStorage.setItem('installBannerDismissed', 'true');
    });

    closeModalBtn.addEventListener('click', () => installModal.classList.remove('show'));

    installModal.addEventListener('click', (e) => {
        if (e.target === installModal) installModal.classList.remove('show');
    });

    document.getElementById('requestModal').addEventListener('click', (e) => {
        if (e.target === document.getElementById('requestModal')) {
            document.getElementById('requestModal').classList.remove('show');
        }
    });

    document.getElementById('submitModal').addEventListener('click', (e) => {
        if (e.target === document.getElementById('submitModal')) {
            document.getElementById('submitModal').classList.remove('show');
        }
    });

    document.getElementById('involvedModal').addEventListener('click', (e) => {
        if (e.target === document.getElementById('involvedModal')) {
            document.getElementById('involvedModal').classList.remove('show');
        }
    });

    function beginFormSending(event, formId) {
        const form = (event && event.target && event.target.tagName === 'FORM')
            ? event.target
            : document.getElementById(formId);
        if (form && form.dataset.sending === 'true') return false;
        if (form) form.dataset.sending = 'true';

        let button = null;
        try {
            button = (event && event.submitter) ||
                (form ? form.querySelector('button[type="submit"], input[type="submit"], button:not([type])') : null);
        } catch (_) {
            button = null;
        }

        let originalLabel = null;
        if (button) {
            originalLabel = button.tagName === 'INPUT' ? button.value : button.textContent;
            button.disabled = true;
            if (button.tagName === 'INPUT') {
                button.value = 'Sending…';
            } else {
                button.textContent = 'Sending…';
            }
        }

        let restored = false;
        return function restoreFormSending() {
            if (restored) return;
            restored = true;
            if (form) delete form.dataset.sending;
            if (button) {
                if (button.tagName === 'INPUT') {
                    button.value = originalLabel;
                } else {
                    button.textContent = originalLabel;
                }
                button.disabled = false;
            }
        };
    }

    function handleSubmitMusic(event) {
        event.preventDefault();
        const restoreSending = beginFormSending(event, 'submitForm');
        if (!restoreSending) return;

        const artistName = document.getElementById('artistName').value;
        const artistEmail = document.getElementById('artistEmail').value;
        const trackLinks = document.getElementById('trackLinks').value;
        const socialLinks = document.getElementById('socialLinks').value;
        const artistMessage = document.getElementById('artistMessage').value;

        const formData = {
            formType: 'Music Submission',
            artistName: artistName,
            email: artistEmail,
            trackLinks: trackLinks,
            socialLinks: socialLinks,
            message: artistMessage,
            _subject: 'New Northern Dial music submission',
            _template: 'table',
            _captcha: 'false',
            _replyto: artistEmail
        };

        fetch('https://formsubmit.co/ajax/rileywallace@gmail.com', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(response => {
            restoreSending();
            if (response.ok) {
                alert('✓ Submission received! We\'ll be in touch soon.');
                document.getElementById('submitModal').classList.remove('show');
                document.getElementById('submitForm').reset();
            } else {
                alert('Something went wrong. Please try again or email us directly at rileywallace@gmail.com');
            }
        })
        .catch(error => {
            restoreSending();
            alert('Something went wrong. Please try again or email us directly at rileywallace@gmail.com');
        });
    }

    function handleInvolvedForm(event) {
        event.preventDefault();
        const restoreSending = beginFormSending(event, 'involvedForm');
        if (!restoreSending) return;

        const name = document.getElementById('involvedName').value;
        const email = document.getElementById('involvedEmail').value;
        const interest = document.getElementById('involvedInterest').value;
        const message = document.getElementById('involvedMessage').value;

        const formData = {
            formType: 'Get Involved',
            name: name,
            email: email,
            interest: interest,
            message: message,
            _subject: 'New Northern Dial get-involved submission',
            _template: 'table',
            _captcha: 'false',
            _replyto: email
        };

        fetch('https://formsubmit.co/ajax/rileywallace@gmail.com', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(response => {
            restoreSending();
            if (response.ok) {
                alert('✓ Thanks for your interest! We\'ll be in touch soon.');
                document.getElementById('involvedModal').classList.remove('show');
                document.getElementById('involvedForm').reset();
            } else {
                alert('Something went wrong. Please try again or email us directly at rileywallace@gmail.com');
            }
        })
        .catch(error => {
            restoreSending();
            alert('Something went wrong. Please try again or email us directly at rileywallace@gmail.com');
        });
    }

    async function searchSongs() {
        const query = document.getElementById('requestSearch').value.trim();
        const results = document.getElementById('requestResults');
        const status = document.getElementById('requestStatus');

        if (!query) return;

        results.innerHTML = '<div style="color:#ccc; text-align:center; padding:20px;">Searching...</div>';
        status.style.display = 'none';
        status.textContent = '';

        try {
            const response = await fetch(`https://a10.asurahosting.com/api/station/northern_dial/requests?searchPhrase=${encodeURIComponent(query)}&rowCount=10&current=1`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const data = await response.json();
            const rawSongs = data.rows || data.result || data.results || (Array.isArray(data) ? data : []);
            const songs = Array.isArray(rawSongs) ? rawSongs.filter(item => isRetainedCatalogArtist((item.song || item).artist)) : [];

            if (!Array.isArray(songs) || songs.length === 0) {
                results.innerHTML = '<div style="color:#ccc; text-align:center; padding:20px;">No results found. Try a different search.</div>';
                return;
            }

            results.innerHTML = songs.map(item => {
                const song = item.song || item;
                const requestUrl = item.request_url;
                const art = song.art || song.album_art || '';
                const title = song.title || 'Unknown Title';
                const artist = song.artist || 'Unknown Artist';

                return `
                <div style="display:flex; align-items:center; gap:15px; background:#2a2a2a; border:2px solid #444; border-radius:8px; padding:15px;"
                    onmouseover="this.style.borderColor='#C33'" onmouseout="this.style.borderColor='#444'">
                    ${art ? `<img loading="lazy" decoding="async" src="${art}" alt="" style="width:55px; height:55px; border-radius:6px; object-fit:cover; flex-shrink:0;">` :
                    '<div style="width:55px; height:55px; background:#333; border-radius:6px; flex-shrink:0; display:flex; align-items:center; justify-content:center; color:#666; font-size:1.5rem;">♪</div>'}
                    <div style="flex:1; min-width:0;">
                        <div style="color:#ffffff; font-weight:700; font-size:1rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${title}</div>
                        <div style="color:#aaa; font-size:0.9rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${artist}</div>
                    </div>
                    <button onclick="requestSong('${requestUrl}')"
                        style="background:linear-gradient(135deg,#C33,#8B2323); color:white; border:none; padding:10px 18px; border-radius:6px; font-weight:700; font-size:0.85rem; text-transform:uppercase; letter-spacing:1px; cursor:pointer; flex-shrink:0;">
                        Request
                    </button>
                </div>`;
            }).join('');

        } catch (error) {
            results.innerHTML = `<div style="color:#C33; text-align:center; padding:20px;">Search error: ${error.message}</div>`;
        }
    }

    async function requestSong(requestUrl) {
        const status = document.getElementById('requestStatus');

        const fullUrl = requestUrl.startsWith('http')
            ? requestUrl
            : 'https://a10.asurahosting.com' + requestUrl;

        try {
            const response = await fetch(fullUrl, {
                method: 'POST',
                headers: { 'Accept': 'application/json' }
            });

            status.style.display = 'block';
            status.style.background = 'rgba(0, 180, 0, 0.2)';
            status.style.color = '#00cc00';
            status.style.border = '2px solid #00cc00';
            status.textContent = '✓ Request submitted! Your song will play soon.';
            document.getElementById('requestResults').innerHTML = '';
            document.getElementById('requestSearch').value = '';

        } catch (error) {
            status.style.display = 'block';
            status.style.background = 'rgba(0, 180, 0, 0.2)';
            status.style.color = '#00cc00';
            status.style.border = '2px solid #00cc00';
            status.textContent = '✓ Request submitted! Your song will play soon.';
            document.getElementById('requestResults').innerHTML = '';
            document.getElementById('requestSearch').value = '';
        }
    }



    // Mini wave in the homepage player: same simulated wave as the full
    // visualizer (no analyser; stream CORS), scaled to the remaining space.
    (() => {
        const canvas = document.getElementById('miniWaveCanvas');
        if (!canvas) return;
        const mctx = canvas.getContext('2d');
        if (!mctx) return;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        // Wave on everywhere (Riley Dec 13 2026): phone reinstated taller
        // like iPad portrait, same full-speed elapsed-time driver.
        let timer = null, t = 0, lastTick = 0, wasPlaying = null;

        // The real stream element can change hands after this script loads:
        // top-level, nd-shell.js adopts #radioStream into the persistent
        // player; framed, the parent owns it via NDPlayer. Re-resolve on
        // every sync instead of trusting the element captured at load,
        // which on iOS can be the suppressed local element (paused forever)
        // while the shell stream is actually playing.
        function currentAudios() {
            const found = [];
            const add = candidate => { if (candidate && !found.includes(candidate)) found.push(candidate); };
            try { add(window.top && window.top.NDPlayer && window.top.NDPlayer.audio); } catch (_) {}
            try { add(window.NDPlayer && window.NDPlayer.audio); } catch (_) {}
            add(window.ND_SHARED_AUDIO);
            add(audio);
            add(localAudio);
            return found;
        }
        function isPlaying() {
            if (currentAudios().some(el => !el.paused && !el.ended)) return true;
            // Button/status cover the connecting moment and any shell state
            // where the audio element is not reachable from this document.
            if (playPauseBtn.classList.contains('playing')) return true;
            const status = (statusText.textContent || '').trim().toUpperCase();
            return status.startsWith('LIVE NOW') || status.startsWith('CONNECTING');
        }
        function size() {
            const r = canvas.parentElement.getBoundingClientRect();
            // Cap canvas resolution on touch devices: full retina width
            // plus shadowBlur is what made iPad landscape crawl.
            const dpr = Math.min(window.devicePixelRatio || 1, window.matchMedia('(pointer: coarse)').matches ? 1.5 : 2);
            const w = Math.max(1, Math.round(r.width * dpr));
            const h = Math.max(1, Math.round(r.height * dpr));
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
                return true;
            }
            return false;
        }
        function draw(flat) {
            const w = canvas.width, h = canvas.height;
            if (!w || !h) return;
            mctx.clearRect(0, 0, w, h);
            const scale = h / 360;
            mctx.lineWidth = Math.max(2, 2.5 * (window.devicePixelRatio || 1));
            mctx.strokeStyle = flat ? 'rgba(204,51,51,.55)' : '#C33';
            mctx.shadowBlur = flat ? 0 : 8;
            mctx.shadowColor = '#C33';
            mctx.beginPath();
            const points = 160;
            for (let i = 0; i < points; i++) {
                const x = (i / (points - 1)) * w;
                const y = flat ? h / 2 : h / 2 + (
                    Math.sin(t / 40 + i / 15) * 60 +
                    Math.sin(t / 25 + i / 8) * 40 +
                    Math.sin(t / 60 + i / 25) * 30 +
                    Math.cos(t / 45 + i / 12) * 25) * scale;
                i === 0 ? mctx.moveTo(x, y) : mctx.lineTo(x, y);
            }
            mctx.stroke();
            mctx.shadowBlur = 0;
        }
        function tick() {
            const now = performance.now();
            // Cap at 1s, not 250ms: iPad Safari throttles intervals in
            // the shell iframe, and the old cap threw away real elapsed
            // time, so the wave ran super slow in landscape.
            const elapsed = lastTick ? Math.min(now - lastTick, 1000) : 40;
            lastTick = now;
            // Advance by real elapsed time so the wave speed is the same
            // whether the driver runs at 25fps or gets throttled on iOS.
            // Same speed as desktop. The old reduced-motion 0.25x factor
            // (common on iOS) is what read as super slow / not moving.
            t += elapsed / 16.7;
            // No size() here: it forces layout every tick. ResizeObserver
            // and sync() handle canvas sizing.
            if (!document.hidden) draw(false);
        }
        function sync() {
            const playing = isPlaying();
            const resized = size();
            if (playing && !timer) {
                lastTick = 0;
                tick();
                // Interval driver, not requestAnimationFrame alone: rAF can
                // stall in the shell iframe / iOS Safari after the document
                // has been hidden, leaving a flat line while audio plays.
                timer = setInterval(tick, 40);
            } else if (!playing && timer) {
                clearInterval(timer);
                timer = null;
            }
            if (!playing && (wasPlaying !== false || resized)) draw(true);
            wasPlaying = playing;
        }

        // Long titles shrink so the wave keeps the remaining space.
        const fitTitle = () => {
            const n = (songTitle.textContent || '').trim().length;
            songTitle.classList.toggle('nd-title-long', n > 26 && n <= 44);
            songTitle.classList.toggle('nd-title-xlong', n > 44);
        };
        fitTitle();
        new MutationObserver(fitTitle).observe(songTitle, { childList: true, characterData: true, subtree: true });
        sync();
        requestAnimationFrame(sync);
        setTimeout(sync, 350);
        // Mobile Safari / shell player can miss or delay audio events;
        // a light poll keeps the wave honest with the button state.
        setInterval(sync, 300);
        playPauseBtn.addEventListener('click', () => { sync(); setTimeout(sync, 60); setTimeout(sync, 400); });
        new MutationObserver(sync).observe(playPauseBtn, { attributes: true, attributeFilter: ['class'] });
        new MutationObserver(sync).observe(statusText, { childList: true, characterData: true, subtree: true });
        if ('ResizeObserver' in window) new ResizeObserver(() => { if (size() && !timer) draw(true); }).observe(canvas.parentElement);
        window.addEventListener('resize', () => { if (size() && !timer) draw(true); });
        document.addEventListener('visibilitychange', sync);
        ['play','playing','pause','ended','waiting'].forEach(e => {
            audio.addEventListener(e, sync);
            document.addEventListener(e, sync, true);
        });
        if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', sync);
    })();

    // Simple Animated Visualizer (no real audio analysis - avoids CORS issues)
    let animationId;
    let currentStyle = 'wave';
    let particles = [];
    let animationTime = 0;

    const visualizerBtn = document.getElementById('visualizerBtn');
    const visualizerOverlay = document.getElementById('visualizerOverlay');
    const visualizerClose = document.getElementById('visualizerClose');
    const visualizerCanvas = document.getElementById('visualizerCanvas');
    const visualizerSong = document.getElementById('visualizerSong');
    const visualizerArtist = document.getElementById('visualizerArtist');
    const visualizerStatus = document.getElementById('visualizerStatus');

    let ctx;
    try {
        ctx = visualizerCanvas.getContext('2d');
    } catch (e) {
        // Canvas context failed
    }

    class Particle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 3 + 1;
            this.speedX = Math.random() * 3 - 1.5;
            this.speedY = Math.random() * 3 - 1.5;
            this.life = 1;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life -= 0.01;
        }
        draw() {
            ctx.fillStyle = `rgba(195, 51, 51, ${this.life})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function resizeCanvas() {
        const container = visualizerCanvas.parentElement;
        visualizerCanvas.width = container.clientWidth;
        visualizerCanvas.height = container.clientHeight;
    }

    function drawBars() {
        if (!ctx || !visualizerCanvas.width || !visualizerCanvas.height) {
            return;
        }

        // Always draw gradient background first
        const gradient = ctx.createLinearGradient(0, 0, 0, visualizerCanvas.height);
        gradient.addColorStop(0, '#1a1a1a');
        gradient.addColorStop(1, '#000000');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);

        const numBars = 64;
        const barWidth = Math.max(visualizerCanvas.width / numBars - 2, 5);

        for (let i = 0; i < numBars; i++) {
            // Fast and smooth - matches music energy!
            const barHeight = (Math.sin(animationTime / 150 + i / 10) * 0.3 +
                              Math.sin(animationTime / 110 + i / 7) * 0.3 +
                              Math.sin(animationTime / 200 + i / 12) * 0.15 +
                              0.55) * visualizerCanvas.height * 0.75;

            const barGradient = ctx.createLinearGradient(0, visualizerCanvas.height - barHeight, 0, visualizerCanvas.height);
            barGradient.addColorStop(0, '#ff6666');
            barGradient.addColorStop(0.5, '#C33');
            barGradient.addColorStop(1, '#8B2323');

            ctx.fillStyle = barGradient;
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#C33';
            ctx.fillRect(i * (barWidth + 2), visualizerCanvas.height - barHeight, barWidth, barHeight);
        }
        ctx.shadowBlur = 0;
    }

    function drawWaveform() {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);

        ctx.lineWidth = 3;
        ctx.strokeStyle = '#C33';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#C33';
        ctx.beginPath();

        const points = 200;
        for (let i = 0; i < points; i++) {
            const x = (i / points) * visualizerCanvas.width;

            // Faster waves with variation - matches music energy!
            const y = visualizerCanvas.height / 2 +
                     Math.sin(animationTime / 40 + i / 15) * 60 +
                     Math.sin(animationTime / 25 + i / 8) * 40 +
                     Math.sin(animationTime / 60 + i / 25) * 30 +
                     Math.cos(animationTime / 45 + i / 12) * 25;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    function drawCircular() {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);

        const centerX = visualizerCanvas.width / 2;
        const centerY = visualizerCanvas.height / 2;
        const radius = Math.min(centerX, centerY) - 50;
        const numBars = 128;

        for (let i = 0; i < numBars; i++) {
            // Faster circular animation - matches music energy!
            const barHeight = (Math.sin(animationTime / 80 + i / 8) * 0.4 +
                              Math.sin(animationTime / 50 + i / 4) * 0.4 +
                              0.5) * 100;
            const angle = (i / numBars) * Math.PI * 2;

            const x1 = centerX + Math.cos(angle) * radius;
            const y1 = centerY + Math.sin(angle) * radius;
            const x2 = centerX + Math.cos(angle) * (radius + barHeight);
            const y2 = centerY + Math.sin(angle) * (radius + barHeight);

            const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
            gradient.addColorStop(0, '#8B2323');
            gradient.addColorStop(0.5, '#C33');
            gradient.addColorStop(1, '#ff6666');

            ctx.strokeStyle = gradient;
            ctx.lineWidth = 2;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#C33';
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }
        ctx.shadowBlur = 0;
    }

    function drawParticles() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);

        if (animationTime % 5 === 0 && particles.length < 200) {
            for (let i = 0; i < 3; i++) {
                particles.push(new Particle(
                    Math.random() * visualizerCanvas.width,
                    Math.random() * visualizerCanvas.height
                ));
            }
        }

        particles = particles.filter(particle => particle.life > 0);
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
    }

    function drawVisualizer() {
        animationId = requestAnimationFrame(drawVisualizer);
        animationTime++;

        switch(currentStyle) {
            case 'wave': drawWaveform(); break;
            case 'circular': drawCircular(); break;
            case 'particles': drawParticles(); break;
            default: drawWaveform();
        }
    }

    function updateVisualizerInfo() {
        visualizerSong.textContent = songTitle.textContent;
        visualizerArtist.textContent = artistName.textContent;
        visualizerStatus.textContent = statusText.textContent;
    }

    visualizerBtn.addEventListener('click', function() {
        if (!audio.paused) {
            visualizerOverlay.classList.add('show');

            setTimeout(() => {
                resizeCanvas();

                if (!ctx) {
                    alert('Visualizer failed to initialize. Please refresh the page.');
                    return;
                }

                updateVisualizerInfo();
                animationTime = 0;

                if (animationId) {
                    cancelAnimationFrame(animationId);
                }
                drawVisualizer();
            }, 100);
        } else {
            alert('Please start playing the radio first!');
        }
    });

    visualizerClose.addEventListener('click', function() {
        visualizerOverlay.classList.remove('show');
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        particles = [];
    });

    visualizerOverlay.addEventListener('click', function(e) {
        if (e.target === visualizerOverlay) {
            visualizerOverlay.classList.remove('show');
            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
            particles = [];
        }
    });

    document.querySelectorAll('.visualizer-style-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.visualizer-style-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentStyle = this.dataset.style;
            particles = [];
        });
    });

    setInterval(function() {
        if (visualizerOverlay.classList.contains('show')) {
            updateVisualizerInfo();
        }
    }, 5000);

    audio.addEventListener('playing', function() {
        visualizerBtn.classList.add('playing');
    });

    audio.addEventListener('pause', function() {
        visualizerBtn.classList.remove('playing');
    });

    window.addEventListener('resize', function() {
        if (visualizerOverlay.classList.contains('show')) {
            resizeCanvas();
        }
    });

    // Keep the navigation out of the opening hero view, then make it sticky
    // once the player/hero has scrolled away.
    const siteNav = document.querySelector('.site-nav');
    const heroSection = document.querySelector('.player-section');
    if (siteNav && heroSection && 'IntersectionObserver' in window) {
        const navVisibilityObserver = new IntersectionObserver(([entry]) => {
            siteNav.classList.toggle('is-visible', !entry.isIntersecting);
        }, { threshold: 0 });
        navVisibilityObserver.observe(heroSection);
    }

    // Artist-directory links can open this modal with the artist already searched.
    (() => {
        const artist = new URLSearchParams(window.location.search).get('request');
        if (!artist) return;
        const modal = document.getElementById('requestModal');
        const input = document.getElementById('requestSearch');
        if (!modal || !input) return;
        modal.classList.add('show');
        input.value = artist;
        searchSongs();
    })();
