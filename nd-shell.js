/* Google Analytics 4 - site-wide tag (G-G24PFXRPMW) */
(function () {
  if (window.__ndGaInstalled) return;
  window.__ndGaInstalled = true;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=G-G24PFXRPMW';
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', 'G-G24PFXRPMW');
})();
// Use the original Northern Dial logo for the sitewide favicon and touch icon.
(() => {
  const faviconUrl = 'https://i.imgur.com/XIAPd0N.png';
  const touchUrl = 'https://i.imgur.com/XIAPd0N.png';
  document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]').forEach(link => link.remove());
  const favicon = document.createElement('link');
  favicon.rel = 'icon';
  favicon.type = 'image/png';
  favicon.href = faviconUrl;
  document.head.appendChild(favicon);
  let appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
  if (!appleIcon) {
    appleIcon = document.createElement('link');
    appleIcon.rel = 'apple-touch-icon';
    document.head.appendChild(appleIcon);
  }
  appleIcon.href = touchUrl;
})();

(() => {
  const LOGO = 'https://i.imgur.com/XIAPd0N.png';
  const path = window.location.pathname;
  const isHomepage = path === '/' || path === '/index.html';
  const isFrench = path === '/fr' || path.startsWith('/fr/') || new URLSearchParams(window.location.search).get('lang') === 'fr';


  const root = isFrench ? '/fr/' : '/';
  const links = isFrench
    ? [
        ['Accueil', '/fr/'],
        ['Émissions', '/features/'],
        ['Daily Mix Down', '/features/daily-mix-down.html'],
        ['Chansons', '/fr/library.html'],
        ['Artistes', '/fr/artists.html'],
        ['Découvrir', '/fr/discover.html'],
        ['Blog', '/fr/blog/']
      ]
    : [
        ['Home', '/'],
        ['Features', '/features/'],
        ['Daily Mix Down', '/features/daily-mix-down.html'],
        ['Songs', '/library.html'],
        ['Artists', '/artists.html'],
        ['Discover', '/discover.html'],
        ['New Releases', '/new-releases.html'],
        ['TV', '/tv.html'],
        ['Blog', '/blog/']
      ];

  const secondary = isFrench
    ? [
        ['Soumettre', '/fr/#submit', 'submit'],
        ['English', '/', 'language']
      ]
    : [
        ['Submit', '/#submit', 'submit'],
        ['Français', '/fr/', 'language']
      ];

  const brandGuideUrl = 'https://github.com/rileywallaceriley/Northern-Dial/raw/refs/heads/main/docs/Northern-Dial-Brand-Messaging-Style-Guide-v13.pdf';

  const aboutLinks = isFrench
    ? [
        ['À propos de Northern Dial', '/fr/a-propos.html', ''],
        ['Archives et Atlas', '/fr/archives.html', ''],
        ['Séances', '/fr/seances.html', ''],
        ['Droits, sources et corrections', '/fr/droits.html', ''],
        ['Accessibilité', '/fr/accessibilite.html', ''],
        ['Guide de marque', brandGuideUrl, 'external']
      ]
    : [
        ['About Northern Dial', '/about.html', ''],
        ['Archive and Atlas', '/archive.html', ''],
        ['Sessions', '/sessions.html', ''],
        ['Rights, Sources and Corrections', '/rights.html', ''],
        ['Audience Survey', '/survey.html', ''],
        ['Accessibility', '/accessibility.html', ''],
        ['Brand Guide', brandGuideUrl, 'external']
      ];

  function loadPageEnhancements() {
    let src = '';

    if (isHomepage) {
      src = '/nd-home-enhancements.js?v=20260927b';
    } else if (path === '/artists.html') {
      src = '/nd-artists-enhancements.js?v=20260927a';
    } else if (path === '/blog/' || path === '/blog/index.html' || path.startsWith('/blog/')) {
      src = '/nd-blog-enhancements.js?v=20261215unpin';
    }

    if (!src || document.querySelector('script[data-nd-page-enhancements]')) return;

    const script = document.createElement('script');
    script.src = src;
    script.defer = true;
    script.dataset.ndPageEnhancements = 'true';
    document.head.appendChild(script);
  }

  function normalized(value) {
    if (!value) return '/';
    const url = new URL(value, window.location.origin);
    let p = url.pathname.replace(/\/index\.html$/, '/');
    if (p.length > 1 && p.endsWith('/')) return p;
    return p;
  }

  function isActive(href) {
    const current = normalized(path);
    const target = normalized(href);
    if (target === '/' || target === '/fr/') return current === target;
    if (target === '/blog/' || target === '/fr/blog/') return current.startsWith(target);
    if (target === '/features/') return current === '/features/' || current === '/features/index.html';
    return current === target;
  }

  function makeLink(label, href, extra = '') {
    const a = document.createElement('a');
    a.className = 'nd-nav-link';
    if (extra === 'submit') a.classList.add('nd-submit-link');
    if (extra === 'language') a.classList.add('nd-language-link');
    if (extra === 'external') {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    a.href = href;
    a.textContent = label;
    if (isActive(href)) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
    return a;
  }

  function removeExistingShell() {
    const directHeader = document.querySelector('body > header');
    let nav = null;
    if (directHeader) nav = directHeader.querySelector('nav');
    if (!nav) nav = document.querySelector('body > nav');
    if (nav && nav.parentElement !== directHeader) nav.remove();
    if (directHeader) directHeader.remove();
  }

    function makeSpotifyLink() {
    const spotifyLink = document.createElement('a');
    spotifyLink.className = 'nd-spotify-link';
    spotifyLink.href = 'https://open.spotify.com/user/xitpxuwq51p3xqufb05n3d699';
    spotifyLink.target = '_blank';
    spotifyLink.rel = 'noopener';
    spotifyLink.setAttribute('aria-label', isFrench ? 'Northern Dial sur Spotify' : 'Northern Dial on Spotify');
    spotifyLink.title = isFrench ? 'Northern Dial sur Spotify' : 'Northern Dial on Spotify';
    spotifyLink.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false"><path d="M17.9,10.9C14.7,9 9.35,8.8 6.3,9.75C5.8,9.9 5.3,9.6 5.15,9.15C5,8.65 5.3,8.15 5.75,8C9.3,6.95 15.15,7.15 18.85,9.35C19.3,9.6 19.45,10.2 19.2,10.65C18.95,11 18.35,11.15 17.9,10.9M17.8,13.7C17.55,14.05 17.1,14.2 16.75,13.95C14.05,12.3 9.95,11.8 6.8,12.8C6.4,12.9 5.95,12.7 5.85,12.3C5.75,11.9 5.95,11.45 6.35,11.35C10,10.25 14.5,10.8 17.6,12.7C17.9,12.85 18.05,13.35 17.8,13.7M16.6,16.45C16.4,16.75 16.05,16.85 15.75,16.65C13.4,15.2 10.45,14.9 6.95,15.7C6.6,15.8 6.3,15.55 6.2,15.25C6.1,14.9 6.35,14.6 6.65,14.5C10.45,13.65 13.75,14 16.35,15.6C16.7,15.75 16.75,16.15 16.6,16.45M12,2C6.48,2 2,6.48 2,12C2,17.52 6.48,22 12,22C17.52,22 22,17.52 22,12C22,6.48 17.52,2 12,2Z"/></svg>';
    return spotifyLink;
  }

    function makeInstagramLink() {
    const instagramLink = document.createElement('a');
    instagramLink.className = 'nd-instagram-link';
    instagramLink.href = 'https://www.instagram.com/northerndialradio';
    instagramLink.target = '_blank';
    instagramLink.rel = 'noopener';
    instagramLink.setAttribute('aria-label', isFrench ? 'Northern Dial sur Instagram' : 'Northern Dial on Instagram');
    instagramLink.title = isFrench ? 'Northern Dial sur Instagram' : 'Northern Dial on Instagram';
    instagramLink.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.439 0-.796-.644-1.44-1.439-1.44z"/></svg>';
    return instagramLink;
  }

  function buildShell() {
    removeExistingShell();

    const header = document.createElement('header');
    header.className = 'nd-site-header';
    header.setAttribute('data-nd-shell', 'header');
    const logoLink = document.createElement('a');
    logoLink.className = 'nd-site-logo';
    logoLink.href = root;
    logoLink.setAttribute('aria-label', isFrench ? 'Accueil Northern Dial' : 'Northern Dial home');
    const img = document.createElement('img');
    img.src = LOGO;
    img.alt = 'Northern Dial';
    logoLink.appendChild(img);
    header.appendChild(logoLink);

    const nav = document.createElement('nav');
    nav.className = 'nd-site-nav';
    nav.setAttribute('aria-label', isFrench ? 'Navigation principale' : 'Main navigation');
    nav.setAttribute('data-nd-shell', 'nav');

    const inner = document.createElement('div');
    inner.className = 'nd-nav-inner';

    const mobileToggle = document.createElement('button');
    mobileToggle.className = 'nd-mobile-toggle';
    mobileToggle.type = 'button';
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileToggle.innerHTML = `<span>Menu</span><span class="nd-menu-icon" aria-hidden="true">☰</span>`;
    inner.appendChild(mobileToggle);

    const primary = document.createElement('div');
    primary.className = 'nd-primary-links';
    primary.style.display = 'flex';
    links.forEach(([label, href]) => primary.appendChild(makeLink(label, href)));

    function closeDropdown(dropdown) {
      dropdown.classList.remove('open');
      dropdown.querySelector('.nd-more-button').setAttribute('aria-expanded', 'false');
    }

    function closeAllDropdowns() {
      document.querySelectorAll('.nd-more.open').forEach(closeDropdown);
    }

    function makeDropdown(label, items) {
      const dropdown = document.createElement('div');
      dropdown.className = 'nd-more';
      const button = document.createElement('button');
      button.className = 'nd-more-button';
      button.type = 'button';
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-haspopup', 'true');
      button.textContent = label;
      const menu = document.createElement('div');
      menu.className = 'nd-more-menu';
      items.forEach(([itemLabel, href, extra]) => menu.appendChild(makeLink(itemLabel, href, extra)));
      dropdown.appendChild(button);
      dropdown.appendChild(menu);
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        const wasOpen = dropdown.classList.contains('open');
        closeAllDropdowns();
        if (!wasOpen) {
          dropdown.classList.add('open');
          button.setAttribute('aria-expanded', 'true');
        }
      });
      return dropdown;
    }

    const about = makeDropdown(isFrench ? 'À propos' : 'About', aboutLinks);
    const more = makeDropdown(isFrench ? 'Plus' : 'More', secondary);
    primary.appendChild(about);
    primary.appendChild(more);

    primary.appendChild(makeSpotifyLink());
    primary.appendChild(makeInstagramLink());
    inner.appendChild(primary);
    nav.appendChild(inner);

    document.body.insertBefore(nav, document.body.firstChild);
    document.body.insertBefore(header, nav);

    mobileToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(open));
      mobileToggle.querySelector('.nd-menu-icon').textContent = open ? '✕' : '☰';
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest || !event.target.closest('.nd-more')) {
        closeAllDropdowns();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeAllDropdowns();
        nav.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileToggle.querySelector('.nd-menu-icon').textContent = '☰';
      }
    });
  }


  function addSpotifyToHomepageNav() {
    document.querySelectorAll('.nd-home-nav-links').forEach((container) => {
      if (container.querySelector('.nd-spotify-link')) return;
      container.appendChild(makeSpotifyLink());
    });
  }

  function addInstagramToHomepageNav() {
    document.querySelectorAll('.nd-home-nav-links').forEach((container) => {
      if (container.querySelector('.nd-instagram-link')) return;
      container.appendChild(makeInstagramLink());
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || window.self !== window.top) return;
    navigator.serviceWorker.register('/service-worker.js', { updateViaCache: 'none' })
      .then((registration) => registration.update())
      .catch(() => {});
  }

  function loadI18n() {
    // The homepage already ships its purpose-built language engine.
    if (isHomepage && document.querySelector('script[src*="homepage_language.js"]')) return;
    if (document.querySelector('script[data-nd-i18n]')) return;

    const script = document.createElement('script');
    script.src = isFrench
      ? '/nd-i18n.js?v=20260927b'
      : '/nd-language-links.js?v=20260927a';
    script.defer = true;
    script.dataset.ndI18n = 'true';
    document.head.appendChild(script);
  }


  /* ND_PERSISTENT_PLAYER_START */
  function initPersistentPlayer() {
    // The parent document owns the live stream. Framed pages keep their normal
    // page scripts and styling, but never create a second persistent player.
    if (window.self !== window.top) return;
    if (document.querySelector('[data-nd-persistent-player]')) return;

    const streamUrl = 'https://a10.asurahosting.com:7220/radio.mp3';
    const nowPlayingUrl = 'https://a10.asurahosting.com/api/nowplaying/northern_dial';
    const initialUrl = window.location.href;
    const initialTitle = document.title;
    const hadHomepagePlayer = Boolean(document.getElementById('radioStream'));

    const player = document.createElement('div');
    player.className = 'nd-mini-player';
    player.dataset.ndPersistentPlayer = 'true';
    player.setAttribute('role', 'region');
    player.setAttribute('aria-label', isFrench ? 'Lecteur radio Northern Dial' : 'Northern Dial radio player');
    player.innerHTML = [
      '<div class="nd-mini-player-inner">',
        '<button class="nd-mini-play" type="button" aria-label="Play Northern Dial"><span class="nd-mini-play-glyph" aria-hidden="true"></span><span class="nd-mini-pause-glyph" aria-hidden="true"><i></i><i></i></span></button>',
        '<div class="nd-mini-copy">',
          '<div class="nd-mini-status"><span class="nd-mini-live-dot" aria-hidden="true"></span><span class="nd-mini-status-text">Northern Dial · Ready</span></div>',
          '<div class="nd-mini-connect" aria-hidden="true"><div class="nd-mini-connect-fill"></div></div>',
          '<div class="nd-mini-track">Northern Dial Radio</div>',
          '<div class="nd-mini-artist">All Killer, All CanCon</div>',
        '</div>',
        '<div class="nd-mini-actions"><button class="nd-mini-add" type="button" disabled aria-label="Add current song to your mix" title="Add current song to your mix">+</button>',
        '<a class="nd-mini-profile" href="/artists.html" hidden>Meet the Artist</a>',
        '<button class="nd-mini-discover" type="button" disabled aria-label="Find similar artists" title="Find similar artists" >🧠</button></div>',
      '</div>'
    ].join('');

    // Plain iOS path (Riley Dec 15 2026, test-page A 4275ms): iOS Safari
    // rejects the CORS-mode Icecast stream (error at 979ms), then recovery
    // waited out a 9s timeout. On iOS/iPadOS the element is born plain and
    // stays plain: no crossOrigin, no WebAudio gain, hardware volume.
    // Never strip crossorigin off an existing element or switch modes on
    // slider touch; that broke playback in f502723 (reverted 954aa6a).
    const isIOSPlayer = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let audio = window.ND_SHARED_AUDIO || document.getElementById('radioStream');
    if (!audio) {
      audio = document.createElement('audio');
      audio.id = 'ndPersistentAudio';
      audio.preload = 'none';
      if (!isIOSPlayer) audio.crossOrigin = 'anonymous';
      audio.src = streamUrl;
      audio.volume = 0.7;
    } else if (!isIOSPlayer && !audio.crossOrigin && audio.paused && audio.readyState === 0) {
      audio.crossOrigin = 'anonymous';
    }
    window.ND_SHARED_AUDIO = audio;
    audio.classList.add('nd-persistent-audio');
    player.appendChild(audio);
    document.body.appendChild(player);

    const playButton = player.querySelector('.nd-mini-play');
    const statusText = player.querySelector('.nd-mini-status-text');
    const connectBarEl = player.querySelector('.nd-mini-connect');
    const connectFillEl = player.querySelector('.nd-mini-connect-fill');
    // Bar styles ride with the shell script so every page gets them even
    // if its cached nd-shell.css predates the bar. Height reserved in
    // layout (opacity only) so the mini player never jumps.
    const connectStyle = document.createElement('style');
    connectStyle.textContent = '.nd-mini-connect{height:5px;margin:5px 0 3px;border-radius:99px;background:rgba(255,255,255,.16);overflow:hidden;opacity:0;transition:opacity .25s ease;max-width:300px}'
      + '.nd-mini-connect.is-active{opacity:1}'
      + '.nd-mini-connect-fill{height:100%;width:0%;border-radius:99px;background:linear-gradient(90deg,#8B2323,#CC3333,#ff6b6b);transition:width .35s ease}'
      + '@media(prefers-reduced-motion:reduce){.nd-mini-connect,.nd-mini-connect-fill{transition:none}}';
    document.head.appendChild(connectStyle);
    // Honest connecting progress (Riley Dec 15 2026): live stream, no
    // total, no real iOS percentage. Advance on loadstart/progress
    // (buffered seconds)/canplay, ease toward 88 between signals, 100
    // only on 'playing', reset on failure. Never fake a precise %.
    const connectState = { pct: 0, timer: null, active: false };
    function connectRender() {
      if (!connectBarEl || !connectFillEl) return;
      connectFillEl.style.width = connectState.pct.toFixed(1) + '%';
      connectBarEl.classList.toggle('is-active', connectState.active);
      connectBarEl.setAttribute('aria-hidden', connectState.active ? 'false' : 'true');
    }
    function connectAdvance(target) {
      if (!connectState.active) return;
      connectState.pct = Math.max(connectState.pct, Math.min(target, 92));
      connectRender();
    }
    function connectStart() {
      connectState.active = true;
      connectState.pct = Math.max(connectState.pct, 8);
      if (connectState.timer) clearInterval(connectState.timer);
      connectState.timer = setInterval(() => {
        const gap = 88 - connectState.pct;
        if (gap > 0.2) { connectState.pct += Math.max(0.35, gap * 0.045); connectRender(); }
      }, 160);
      connectRender();
    }
    function connectStop(complete) {
      if (connectState.timer) { clearInterval(connectState.timer); connectState.timer = null; }
      if (complete && connectState.active) {
        connectState.pct = 100; connectRender();
        setTimeout(() => { connectState.active = false; connectState.pct = 0; connectRender(); }, 450);
      } else {
        connectState.active = false; connectState.pct = 0; connectRender();
      }
    }
    const trackText = player.querySelector('.nd-mini-track');
    const artistText = player.querySelector('.nd-mini-artist');
    const profileLink = player.querySelector('.nd-mini-profile');
    const addButton = player.querySelector('.nd-mini-add');
    const updateMiniAdd = () => {
      const artist=artistText.textContent, title=trackText.textContent;
      const saved=window.NorthernDialMix?.snapshot().some(t=>t.artist===artist && t.title===title);
      addButton.disabled=!window.NorthernDialMix || !artist || artist==='Unknown Artist' || artist==='All Killer, All CanCon' || saved;
      addButton.textContent=saved?'✓':'+';
      addButton.setAttribute('aria-label',(saved?'Saved to mix: ':'Add to mix: ')+artist+' - '+title);
    };
    addButton.addEventListener('click',()=>window.NorthernDialMix?.add({artist:artistText.textContent,title:trackText.textContent}));
    document.addEventListener('nd:mixchange',updateMiniAdd);
    const discoverButton = player.querySelector('.nd-mini-discover');
    function discoverArtist(artist) {
      const name = String(artist || "").trim();
      if (!name || name === 'Unknown Artist' || name === 'All Killer, All CanCon') return;
      openPersistentPage('/discover.html?artist=' + encodeURIComponent(name), true);
    }
    discoverButton.addEventListener('click', () => discoverArtist(artistText.textContent));

    let artistLookupPromise = null;
    let currentArtistKey = '';
    let initialPage = null;
    let frame = null;
    let pendingFrame = null;
    let navigationToken = 0;
    let homeObserver = null;
    let shellMode = false;
    let expectedFrameUrl = '';
    let userWantsPlayback = !audio.paused && !audio.ended;
    let resumeTimer = null;
    let latestNowPlayingData = null;
    let playRequestPending = false;

    // iOS Safari ignores HTMLMediaElement.volume (hardware buttons only), so
    // the homepage slider did nothing on iPhone. On iOS, route the stream
    // through a WebAudio GainNode instead, engaged lazily the first time the
    // slider moves so untouched sessions keep plain background playback.
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let desiredVolume = 0.7;
    let gainContext = null;
    let gainNode = null;
    function ensureGainNode() {
      if (gainNode) {
        if (gainContext && gainContext.state === 'suspended') gainContext.resume().catch(() => {});
        return true;
      }
      // Only reroute a CORS-mode element; a non-CORS stream through
      // MediaElementSource would be silenced by the browser.
      if (!isIOS || audio.crossOrigin !== 'anonymous') return false;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        gainContext = new AC();
        const source = gainContext.createMediaElementSource(audio);
        gainNode = gainContext.createGain();
        gainNode.gain.value = desiredVolume;
        source.connect(gainNode);
        gainNode.connect(gainContext.destination);
        if (gainContext.state === 'suspended') gainContext.resume().catch(() => {});
        return true;
      } catch (_) {
        gainContext = null;
        gainNode = null;
        return false;
      }
    }
    function applyVolume(value) {
      desiredVolume = Math.max(0, Math.min(1, Number(value) || 0));
      audio.volume = desiredVolume;
      if (ensureGainNode() && gainNode) {
        try { gainNode.gain.setTargetAtTime(desiredVolume, gainContext.currentTime, 0.03); }
        catch (_) { gainNode.gain.value = desiredVolume; }
      }
    }
    // iOS can suspend the context when the screen locks; resume on return.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && gainContext && gainContext.state === 'suspended' && !audio.paused) {
        gainContext.resume().catch(() => {});
      }
    });
    audio.addEventListener('playing', () => {
      if (gainContext && gainContext.state === 'suspended') gainContext.resume().catch(() => {});
    });

    // Self-healing play (Riley Dec 13, 2026: player doesn't connect).
    // A bare audio.play() can hang forever on iOS with a stale element,
    // a suspended gain context, or a dead source, leaving CONNECTING up
    // and every later tap ignored. Wait for real playback, and on
    // rejection, error, or timeout retry once from a fresh stream URL.
    function attemptPlay(timeoutMs) {
      return new Promise((resolve, reject) => {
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
        if (gainContext && gainContext.state !== 'running') {
          gainContext.resume().catch(() => {});
        }
        const playPromise = audio.play();
        if (playPromise && playPromise.catch) {
          playPromise.catch(error => finish(reject, error));
        }
        if (!audio.paused && audio.readyState >= 2) finish(resolve);
      });
    }
    function resetStreamSource(plain) {
      try { audio.pause(); } catch (_) {}
      if (plain) {
        // iOS Safari can reject the CORS-mode Icecast stream outright
        // (CONNECTION ERROR on iPhone/iPad while desktop plays fine),
        // which arrived with the Dec 13 crossorigin change for the
        // WebAudio volume gain. A plain, non-CORS source is how the
        // stream played on iOS before that change, so recovery drops
        // CORS mode rather than retrying the same failing mode. The
        // gain node, if already built, keeps working; if it was never
        // built, ensureGainNode stays off and hardware volume rules.
        try { audio.removeAttribute('crossorigin'); } catch (_) {}
        try { audio.crossOrigin = null; } catch (_) {}
      }
      audio.src = streamUrl + '?nd=' + Date.now();
      audio.load();
    }
    async function playWithRecovery() {
      connectStart();
      userWantsPlayback = true;
      enforceSingleAudio();
      // Dead element from a previous failed attempt: go straight fresh.
      if (audio.error || audio.networkState === 3) resetStreamSource(false);
      try {
        await attemptPlay(9000);
      } catch (_) {
        resetStreamSource(true);
        try {
          await attemptPlay(12000);
        } catch (_) {
          resetStreamSource(true);
          await attemptPlay(12000);
        }
      }
      renderPlaybackState();
    }
    // Real-signal advances for the connecting bar.
    audio.addEventListener('loadstart', () => connectAdvance(22));
    audio.addEventListener('progress', () => {
      let buffered = 0;
      try {
        if (audio.buffered && audio.buffered.length) {
          buffered = audio.buffered.end(audio.buffered.length - 1) - (audio.currentTime || 0);
        }
      } catch (_) {}
      connectAdvance(buffered > 0 ? 35 + Math.min(buffered, 6) / 6 * 50 : 40);
    });
    audio.addEventListener('loadeddata', () => connectAdvance(65));
    audio.addEventListener('canplay', () => connectAdvance(90));
    audio.addEventListener('waiting', () => { if (!audio.paused) connectStart(); });

    // One stream per top-level Northern Dial session. Framed pages can use
    // this API instead of creating/controlling their own audio element.
    window.NDPlayer = {
      audio,
      discoverArtist,
      play: playWithRecovery,
      pause: () => {
        connectStop(false);
        userWantsPlayback = false;
        audio.pause();
        renderPlaybackState();
      },
      setVolume: applyVolume,
      getVolume: () => desiredVolume,
      isPlaying: () => !audio.paused && !audio.ended
    };

    function setPlayerHeight() {
      const height = Math.ceil(player.getBoundingClientRect().height || 76);
      document.documentElement.style.setProperty('--nd-player-height', height + 'px');
    }
    setPlayerHeight();
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(setPlayerHeight);
      observer.observe(player);
    } else {
      window.addEventListener('resize', setPlayerHeight, { passive: true });
    }

    function setMiniVisible(visible) {
      player.classList.toggle('nd-mini-visible', Boolean(visible));
      if (!isHomepage) document.body.classList.add('nd-has-mini-player');
    }

    if (isHomepage && hadHomepagePlayer) {
      const homepagePlayer = document.querySelector('.player-section');
      if (homepagePlayer && 'IntersectionObserver' in window) {
        homeObserver = new IntersectionObserver(([entry]) => {
          if (!shellMode) setMiniVisible(!entry.isIntersecting);
        }, { threshold: 0 });
        homeObserver.observe(homepagePlayer);
      }
    } else {
      setMiniVisible(true);
    }

    function neutralizeDuplicateAudio(rootDocument) {
      const doc = rootDocument || document;
      try {
        doc.querySelectorAll('audio').forEach((candidate) => {
          if (candidate === audio) return;
          try {
            candidate.pause();
            candidate.removeAttribute('src');
            candidate.querySelectorAll('source').forEach((source) => source.removeAttribute('src'));
            candidate.load();
            candidate.dataset.ndSuppressedAudio = 'true';
          } catch (_) {}
        });
      } catch (_) {}
    }

    function enforceSingleAudio() {
      neutralizeDuplicateAudio(document);
      if (frame?.contentDocument) neutralizeDuplicateAudio(frame.contentDocument);
      if (pendingFrame?.contentDocument) neutralizeDuplicateAudio(pendingFrame.contentDocument);
    }

    function renderPlaybackState() {
      const playing = !audio.paused && !audio.ended;
      playButton.classList.toggle('playing', playing);
      playButton.setAttribute('aria-label', playing ? 'Pause Northern Dial' : 'Play Northern Dial');
      playButton.setAttribute('aria-busy', playRequestPending ? 'true' : 'false');
      if (!playRequestPending) {
        statusText.textContent = playing ? 'Northern Dial · Live' : 'Northern Dial · Paused';
      }
      player.classList.toggle('is-playing', playing);
    }

    async function resumeIfWanted() {
      if (!userWantsPlayback || !audio.paused) return;
      enforceSingleAudio();
      if (resumeTimer) {
        window.clearTimeout(resumeTimer);
        resumeTimer = null;
      }
      try {
        await playWithRecovery();
      } catch (_) {
        connectStop(false);
        statusText.textContent = 'Northern Dial · Tap play to resume';
      }
    }

    function scheduleResume() {
      if (!shellMode || !userWantsPlayback) return;
      if (resumeTimer) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        resumeTimer = null;
        resumeIfWanted();
      }, 80);
    }

    async function loadArtistLookup() {
      if (!artistLookupPromise) {
        artistLookupPromise = fetch('/artist-profile-index.json', { cache: 'no-cache' })
          .then((response) => response.ok ? response.json() : {})
          .catch(() => ({}));
      }
      return artistLookupPromise;
    }

    function normalizeArtist(value) {
      return String(value || '')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[’‘]/g, "'")
        .replace(/\s+/g, ' ')
        .trim()
        .toLocaleLowerCase('en-CA');
    }

    function primaryArtist(value) {
      return String(value || '')
        .split(/\s*\/\s*|\s+(?:feat\.?|ft\.?|featuring|with|x)\s+|,\s*|\s+&\s+/i)[0]
        .trim();
    }

    async function updateProfileLink(artist) {
      const key = normalizeArtist(artist);
      if (!key || key === currentArtistKey) return;
      currentArtistKey = key;
      profileLink.hidden = true;

      const lookup = await loadArtistLookup();
      // Prefer an exact act, then any credited collaborator who has a profile.
      const credits = [artist, ...String(artist || '').split(/\s*\/\s*|\s+(?:feat\.?|ft\.?|featuring|with|x)\s+|,\s*|\s+&\s+/i).map(name => name.trim()).filter(Boolean)];
      const entries = Object.entries(lookup);
      let matchedArtist = '';
      let href = '';
      for (const candidate of credits) {
        href = lookup[candidate] ||
          entries.find(([name]) => normalizeArtist(name) === normalizeArtist(candidate))?.[1];
        if (href) {
          matchedArtist = candidate;
          break;
        }
      }

      if (!href) return;
      profileLink.href = href;
      profileLink.textContent = isFrench ? "Voir l'artiste" : 'Meet the Artist';
      profileLink.setAttribute('aria-label', 'Meet ' + matchedArtist + ' on Northern Dial');
      profileLink.hidden = false;
    }

    function updateMediaSession(title, artist) {
      if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: title || 'Northern Dial Radio',
          artist: artist || 'All Killer, All CanCon',
          album: 'Northern Dial Radio',
          artwork: [{ src: LOGO, sizes: '512x512', type: 'image/png' }]
        });
        navigator.mediaSession.setActionHandler('play', () => {
          playWithRecovery().catch(() => {});
        });
        navigator.mediaSession.setActionHandler('pause', () => {
          userWantsPlayback = false;
          audio.pause();
        });
      } catch (_) {}
    }


    function broadcastStationData(data) {
      latestNowPlayingData = data;
      try {
        document.dispatchEvent(new CustomEvent('nd:nowplaying', { detail: data }));
      } catch (_) {}

      if (frame && frame.contentWindow && frame.contentDocument) {
        try {
          frame.contentDocument.dispatchEvent(
            new frame.contentWindow.CustomEvent('nd:nowplaying', { detail: data })
          );
        } catch (_) {}
      }
    }

    async function refreshNowPlaying() {
      if (document.hidden && (audio.paused || audio.ended)) return;
      try {
        const response = await fetch(nowPlayingUrl, { cache: 'no-store' });
        if (!response.ok) return;
        const data = await response.json();
        broadcastStationData(data);
        const song = data && data.now_playing && data.now_playing.song;
        if (!song) return;
        const title = song.title || 'Unknown Track';
        const artist = song.artist || 'Unknown Artist';
        trackText.textContent = title;
        artistText.textContent = artist;
        updateMiniAdd();
        discoverButton.disabled = !artist || artist === 'Unknown Artist';
        discoverButton.setAttribute('aria-label', (isFrench ? 'Trouver des artistes similaires à ' : 'Find similar artists to ') + artist);
        updateProfileLink(artist);
        updateMediaSession(title, artist);
      } catch (_) {}
    }

    playButton.addEventListener('click', async () => {
      if (playRequestPending) return;

      try {
        if (audio.paused || audio.ended) {
          playRequestPending = true;
          userWantsPlayback = true;
          enforceSingleAudio();

          // Acknowledge the tap immediately so iOS stream startup never feels dead.
          playButton.classList.add('playing');
          playButton.setAttribute('aria-busy', 'true');
          statusText.textContent = 'Northern Dial · Connecting';

          await playWithRecovery();
        } else {
          userWantsPlayback = false;
          audio.pause();
        }
      } catch (_) {
        connectStop(false);
        userWantsPlayback = false;
        statusText.textContent = 'Northern Dial · Tap to retry';
      } finally {
        playRequestPending = false;
        renderPlaybackState();
      }
    });

    audio.addEventListener('playing', () => {
      connectStop(true);
      userWantsPlayback = true;
      renderPlaybackState();
    });

    audio.addEventListener('pause', () => {
      renderPlaybackState();
      if (shellMode && userWantsPlayback) scheduleResume();
      else if (!shellMode) userWantsPlayback = false;
    });

    audio.addEventListener('ended', () => {
      renderPlaybackState();
      if (shellMode && userWantsPlayback) scheduleResume();
    });
    audio.addEventListener('error', () => {
      // A failed first attempt is recovered inside playWithRecovery;
      // do not flash a connection error while that retry is running.
      statusText.textContent = playRequestPending
        ? 'Northern Dial · Connecting'
        : 'Northern Dial · Connection error';
      renderPlaybackState();
    });

    document.addEventListener('play', (event) => {
      const candidate = event.target;
      if (candidate instanceof HTMLMediaElement && candidate !== audio) {
        try {
          candidate.pause();
          candidate.removeAttribute('src');
          candidate.querySelectorAll?.('source').forEach((source) => source.removeAttribute('src'));
          candidate.load();
        } catch (_) {}
      }
    }, true);

    renderPlaybackState();
    refreshNowPlaying();
    window.setInterval(refreshNowPlaying, 10000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refreshNowPlaying();
    });

    function isModifiedClick(event) {
      return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    }

    function linkUrl(anchor, baseHref) {
      if (!anchor || !anchor.getAttribute('href')) return null;
      if (anchor.hasAttribute('download')) return null;
      const target = (anchor.getAttribute('target') || '').toLowerCase();
      if (target && target !== '_self') return null;

      let url;
      try {
        url = new URL(anchor.getAttribute('href'), baseHref || window.location.href);
      } catch (_) {
        return null;
      }

      if (url.origin !== window.location.origin) return null;
      if (!/^https?:$/.test(url.protocol)) return null;
      if (/\.(?:pdf|zip|mp3|m4a|wav|flac|jpg|jpeg|png|gif|webp|svg|json|xml)$/i.test(url.pathname)) return null;
      return url;
    }

    function wrapInitialPage() {
      if (initialPage) return;
      initialPage = document.createElement('div');
      initialPage.id = 'nd-initial-document';

      const nodes = [...document.body.childNodes].filter((node) => node !== player && node !== frame);
      nodes.forEach((node) => initialPage.appendChild(node));
      document.body.insertBefore(initialPage, player);
    }

    function wireFrameDocument(activeFrame, destination) {
      const childWindow = activeFrame.contentWindow;
      const childDocument = activeFrame.contentDocument;
      if (!childWindow || !childDocument || childWindow.location.origin !== window.location.origin) {
        return false;
      }

      const loadedUrl = childWindow.location.href;
      if (!loadedUrl || loadedUrl === 'about:blank') return false;

      const targetUrl = new URL(destination, initialUrl);
      const actualUrl = new URL(loadedUrl);
      const targetPath = targetUrl.pathname.replace(/\/index\.html$/, '/');
      const actualPath = actualUrl.pathname.replace(/\/index\.html$/, '/');

      if (actualUrl.origin !== targetUrl.origin ||
          actualPath !== targetPath ||
          actualUrl.search !== targetUrl.search) {
        return false;
      }

      const canonical = childDocument.querySelector('link[rel="canonical"]');
      if (canonical) {
        try {
          const canonicalUrl = new URL(canonical.href, loadedUrl);
          const canonicalPath = canonicalUrl.pathname.replace(/\/index\.html$/, '/');
          if (canonicalUrl.origin === targetUrl.origin &&
              canonicalPath !== targetPath &&
              targetPath !== '/') {
            return false;
          }
        } catch (_) {}
      }

      if (latestNowPlayingData) {
        try {
          childDocument.dispatchEvent(
            new childWindow.CustomEvent('nd:nowplaying', { detail: latestNowPlayingData })
          );
        } catch (_) {}
      }

      if (childWindow.location.pathname === '/' || childWindow.location.pathname === '/index.html') {
        const style = childDocument.createElement('style');
        style.dataset.ndFramedHome = 'true';
        style.textContent = '.player-section{display:none!important}.home-top-grid{display:block!important}.home-top-grid .discovery-banner{margin:0 0 38px!important}';
        childDocument.head.appendChild(style);

        neutralizeDuplicateAudio(childDocument);

        // Safari can execute framed Home scripts before they see the parent
        // controller. Capture the controls here so they always operate the
        // single parent stream, regardless of child-script timing.
        childDocument.addEventListener('click', async (event) => {
          const control = event.target.closest && event.target.closest('#playPauseBtn');
          if (!control) return;
          event.preventDefault();
          event.stopImmediatePropagation();

          try {
            if (audio.paused || audio.ended) {
              await playWithRecovery();
            } else {
              userWantsPlayback = false;
              audio.pause();
            }
          } catch (_) {}
          renderPlaybackState();
        }, true);

        childDocument.addEventListener('input', (event) => {
          const control = event.target.closest && event.target.closest('#volumeSlider');
          if (!control) return;
          event.stopImmediatePropagation();
          applyVolume(Number(control.value) / 100);
        }, true);

        const childVolume = childDocument.getElementById('volumeSlider');
        if (childVolume) childVolume.value = Math.round(desiredVolume * 100);
      }

      childDocument.addEventListener('click', (event) => {
        if (event.defaultPrevented || isModifiedClick(event)) return;
        const anchor = event.target.closest && event.target.closest('a');
        if (!anchor) return;

        const href = anchor.getAttribute('href');
        if (!href) return;

        let candidate;
        try {
          candidate = new URL(href, childWindow.location.href);
        } catch (_) {
          return;
        }

        if (candidate.origin !== window.location.origin) {
          if (!anchor.getAttribute('target')) {
            anchor.setAttribute('target', '_blank');
            anchor.setAttribute('rel', 'noopener');
          }
          return;
        }

        if (candidate.pathname === childWindow.location.pathname &&
            candidate.search === childWindow.location.search &&
            candidate.hash) {
          return;
        }

        const internal = linkUrl(anchor, childWindow.location.href);
        if (!internal) return;
        event.preventDefault();
        openPersistentPage(internal.href, true);
      }, true);

      return true;
    }

    function loadDestinationFrame(destination, pushHistory) {
      const token = ++navigationToken;

      if (pendingFrame) {
        pendingFrame.remove();
        pendingFrame = null;
      }

      const nextFrame = document.createElement('iframe');
      pendingFrame = nextFrame;
      nextFrame.className = 'nd-persistent-frame nd-persistent-frame-loading';
      nextFrame.title = isFrench ? 'Contenu Northern Dial' : 'Northern Dial page content';
      nextFrame.setAttribute('loading', 'eager');
      nextFrame.setAttribute('aria-hidden', 'true');

      // Set src before insertion. This matters on iOS Safari: a blank same-origin
      // frame can inherit/resolve against the changing parent URL and render empty.
      nextFrame.src = destination;

      let retried = false;
      nextFrame.addEventListener('load', () => {
        if (token !== navigationToken) {
          nextFrame.remove();
          return;
        }

        let ready = false;
        try {
          ready = wireFrameDocument(nextFrame, destination);
        } catch (_) {
          ready = false;
        }

        if (!ready) {
          if (!retried) {
            retried = true;
            try {
              const retryUrl = new URL(destination, initialUrl);
              retryUrl.searchParams.set('_ndnav', String(Date.now()));
              nextFrame.contentWindow.location.replace(retryUrl.href);
            } catch (_) {}
          }
          return;
        }

        if (frame && frame !== nextFrame) frame.remove();
        frame = nextFrame;
        pendingFrame = null;

        nextFrame.classList.remove('nd-persistent-frame-loading');
        nextFrame.removeAttribute('aria-hidden');

        document.body.classList.add('nd-persistent-browsing', 'nd-has-mini-player');
        if (initialPage) initialPage.hidden = true;

        try {
          const loadedTitle = nextFrame.contentDocument && nextFrame.contentDocument.title;
          if (loadedTitle) document.title = loadedTitle;
        } catch (_) {}

        expectedFrameUrl = destination;
        if (pushHistory) {
          history.pushState(
            Object.assign({}, history.state, { ndPersistentUrl: destination }),
            '',
            destination
          );
        }

        updateMediaSession(trackText.textContent, artistText.textContent);
        resumeIfWanted();
        window.scrollTo(0, 0);
      });

      document.body.insertBefore(nextFrame, player);
    }

    function openPersistentPage(url, pushHistory) {
      const wasPlaying = !audio.paused && !audio.ended;
      if (wasPlaying) userWantsPlayback = true;

      const destination = new URL(url, initialUrl).href;
      wrapInitialPage();
      shellMode = true;
      setMiniVisible(true);

      // Keep the current page visible until the destination has verifiably
      // loaded. This prevents Safari from ever exposing a blank content frame.
      loadDestinationFrame(destination, pushHistory);
      resumeIfWanted();
    }

    function restoreInitialPage() {
      if (!initialPage) return;
      shellMode = false;
      document.body.classList.remove('nd-persistent-browsing');
      frame.hidden = true;
      initialPage.hidden = false;
      document.title = initialTitle;

      if (isHomepage && hadHomepagePlayer) {
        const homepagePlayer = initialPage.querySelector('.player-section');
        if (homepagePlayer) {
          const rect = homepagePlayer.getBoundingClientRect();
          setMiniVisible(rect.bottom <= 0 || rect.top >= window.innerHeight);
        } else {
          setMiniVisible(false);
        }
      } else {
        setMiniVisible(true);
      }
    }

    document.addEventListener('click', (event) => {
      if (event.defaultPrevented || isModifiedClick(event)) return;
      if (event.target.closest && event.target.closest('[data-nd-persistent-player]')) return;

      const anchor = event.target.closest && event.target.closest('a');
      if (!anchor) return;
      const url = linkUrl(anchor, window.location.href);
      if (!url) return;

      if (url.pathname === window.location.pathname &&
          url.search === window.location.search &&
          url.hash) {
        return;
      }

      // Preserve normal navigation until the listener has actively started audio.
      // Once playing, internal navigation becomes app-like and the stream survives.
      if (audio.paused || audio.ended) return;

      event.preventDefault();
      openPersistentPage(url.href, true);
    }, true);

    window.addEventListener('popstate', () => {
      if (window.location.href === initialUrl) {
        restoreInitialPage();
        return;
      }
      if (!audio.paused && !audio.ended) {
        openPersistentPage(window.location.href, false);
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && shellMode && userWantsPlayback) resumeIfWanted();
    });

    profileLink.addEventListener('click', (event) => {
      if (audio.paused || audio.ended) return;
      const url = linkUrl(profileLink, window.location.href);
      if (!url) return;
      event.preventDefault();
      openPersistentPage(url.href, true);
    });
  }
  /* ND_PERSISTENT_PLAYER_END */


  function initArtistBackToTop() {
    if (path !== '/artists.html' && path !== '/fr/artists.html') return;
    const list = document.getElementById('artistList');
    if (!list || document.querySelector('.nd-artist-back-to-top')) return;

    const rows = [...list.querySelectorAll(':scope > details')];
    const firstB = rows.find(row => /^B/i.test(row.querySelector('summary')?.textContent.trim() || ''));
    if (!firstB) return;

    const style = document.createElement('style');
    style.textContent = `
      .nd-artist-back-to-top {
        position: fixed; right: max(16px, env(safe-area-inset-right));
        bottom: ${window.self !== window.top ? '16px' : 'calc(var(--nd-player-height, 76px) + 20px + env(safe-area-inset-bottom))'};
        z-index: 2147482500; min-height: 44px; padding: 12px 16px;
        border: 2px solid #fff; border-radius: 6px; background: #a82424;
        color: #fff; box-shadow: 0 3px 14px rgba(0,0,0,.25);
        font: 700 1rem 'Roboto Condensed', sans-serif; cursor: pointer;
      }
      .nd-artist-back-to-top[hidden],
      body.nd-persistent-browsing > .nd-artist-back-to-top { display: none !important; }
      .nd-artist-back-to-top:hover { background: #861b1b; }
      .nd-artist-back-to-top:focus-visible { outline: 3px solid #1a1a1a; outline-offset: 3px; }
    `;
    document.head.appendChild(style);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'nd-artist-back-to-top';
    button.setAttribute('data-no-translate', '');
    button.textContent = isFrench ? 'Haut de page' : 'Back to top';
    button.hidden = true;
    document.body.appendChild(button);

    function update() {
      // The first B marks the end of the A section. Filtering can hide it.
      const boundary = firstB.getClientRects().length ? firstB
        : rows.find(row => row.getClientRects().length &&
          /^[B-Z]/i.test(row.querySelector('summary')?.textContent.trim() || ''));
      button.hidden = !boundary || boundary.getBoundingClientRect().top > 0;
    }

    let queued = false;
    function scheduleUpdate() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; update(); });
    }
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    list.addEventListener('toggle', scheduleUpdate, true);
    document.addEventListener('input', scheduleUpdate);
    if ('ResizeObserver' in window) new ResizeObserver(scheduleUpdate).observe(list);

    button.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
      const heading = document.getElementById('page-title');
      if (heading) {
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    });
    update();
  }

  function init() {
    registerServiceWorker();
    if (!isHomepage) buildShell();
    if (isHomepage) addSpotifyToHomepageNav();
    if (isHomepage) addInstagramToHomepageNav();
    loadI18n();
    loadPageEnhancements();
    initArtistBackToTop();
    initPersistentPlayer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
// Load the browser-local discovery mix on every page.
(() => {
  if (document.getElementById('nd-mix-script')) return;
  const script = document.createElement('script');
  script.id = 'nd-mix-script';
  script.src = '/nd-mix.js?v=20261008f';
  script.defer = true;
  document.head.appendChild(script);
})();


/* Compact author badges on Northern Dial editorial stories. */
(() => {
  if (!/^\/blog\/[^/]+\.html$/.test(window.location.pathname) || window.location.pathname === '/blog/index.html') return;
  if (document.getElementById('nd-authors-script')) return;
  const s = document.createElement('script');
  s.id = 'nd-authors-script';
  s.src = '/nd-authors.js?v=20261113b';
  s.defer = true;
  document.head.appendChild(s);
})();

/* Automated request & shout-out line banner — every page (2026-12-23). */
(() => {
  const init = () => {
    if (document.querySelector('.nd-request-line')) return;
    const path = window.location.pathname;
    const isFrench = path === '/fr' || path.startsWith('/fr/') || new URLSearchParams(window.location.search).get('lang') === 'fr';
    if (!document.querySelector('link[data-nd-banner-bottom]')) { const l=document.createElement('link'); l.rel='stylesheet'; l.href='/nd-banner.css?v=20261223bottom'; l.setAttribute('data-nd-banner-bottom','1'); document.head.appendChild(l); }
    const banner = document.createElement('section');
    banner.className = 'nd-request-line';
    banner.setAttribute('aria-label', isFrench ? 'Ligne automatisée de demandes et de dédicaces de Northern Dial' : 'Northern Dial automated request and shout-out line');
    banner.innerHTML = isFrench
      ? '<div class="nd-request-line-text"><p class="nd-request-line-eyebrow">Ligne automatisée de demandes et de dédicaces</p><p class="nd-request-line-number"><a href="tel:+13654001801">365-400-1801</a></p><p class="nd-request-line-copy">Demandez votre chanson, ou laissez vos dédicaces et promos en ondes. Entendez-vous sur le Dial.</p></div>'
      : '<div class="nd-request-line-text"><p class="nd-request-line-eyebrow">Automated Request &amp; Shout-Out Line</p><p class="nd-request-line-number"><a href="tel:+13654001801">365-400-1801</a></p><p class="nd-request-line-copy">Request your song, or leave your on-air shout-outs and promos. Hear yourself on the Dial.</p></div>';
    if (path === '/links' || path.startsWith('/links/')) {
      const wrap = document.querySelector('main.wrap');
      const dupLogo = document.querySelector('main.wrap > img.logo');
      if (dupLogo) dupLogo.remove();
      banner.classList.add('nd-request-line--links');
      if (wrap) {
        wrap.appendChild(banner);
        const foot = wrap.querySelector('.foot');
        if (foot) wrap.appendChild(foot);
        const icon = document.getElementById('playIcon');
        if (icon) {
          const fixIcon = () => { if (icon.textContent === '\u25B6') icon.textContent = '\u25B6\uFE0E'; };
          fixIcon();
          new MutationObserver(fixIcon).observe(icon, { childList: true, characterData: true, subtree: true });
        }
        return;
      }
    }
    const customPlayer = document.querySelector('.custom-player');
    if (customPlayer) {
      banner.classList.add('nd-request-line--player');
      const cta = banner.querySelector('.nd-request-line-cta');
      if (cta) cta.remove();
      customPlayer.appendChild(banner);
      document.body.classList.add('nd-has-request-line');
      const alexa = customPlayer.querySelector('.nd-alexa-listening');
      if (alexa) { alexa.classList.add('nd-alexa-strip'); customPlayer.appendChild(alexa); }
      return;
    }
    banner.classList.add('nd-request-line--bottom');
    const foot = document.querySelector('footer.nd-project-links, footer.foot');
    if (foot) { foot.insertAdjacentElement('beforebegin', banner); return; }
    const main = document.querySelector('main');
    if (main) { main.appendChild(banner); return; }
    document.body.appendChild(banner);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
