/* ==========================================================================
   PlayRoot — Interactive Storybook, Sun-Moon Dial, A-Z Explorer, & Safe Contact
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------------------
  // 1. Mobile Navigation Drawer
  // ------------------------------------------------------------------------
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ------------------------------------------------------------------------
  // 2. Scroll Reveal Observer
  // ------------------------------------------------------------------------
  const revealEls = document.querySelectorAll('.reveal');
  const revealAll = () => {
    revealEls.forEach((el) => el.classList.add('visible'));
  };
  const revealInOrAboveViewport = (observer) => {
    const viewHeight = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach((el) => {
      if (el.classList.contains('visible')) return;
      if (el.getBoundingClientRect().top < viewHeight) {
        el.classList.add('visible');
        if (observer) observer.unobserve(el);
      }
    });
  };

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: '0px 0px -8% 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
    revealInOrAboveViewport(observer);

    window.addEventListener('load', () => {
      setTimeout(() => revealInOrAboveViewport(observer), 1500);
    }, { once: true });

    window.addEventListener('hashchange', () => {
      revealAll();
      observer.disconnect();
    });
  } else {
    revealAll();
  }

  // ------------------------------------------------------------------------
  // 3. Coming Soon Popover & Protected Contact Mailto Handler
  //    (Never displays raw email text on any webpage)
  // ------------------------------------------------------------------------
  const popover = document.getElementById('coming-soon-popover');
  const popoverClose = document.getElementById('coming-soon-close');
  let popoverTimer = null;

  function showComingSoonNotice() {
    if (!popover) return;
    popover.classList.add('open');
    clearTimeout(popoverTimer);
    popoverTimer = setTimeout(() => {
      popover.classList.remove('open');
    }, 5000);
  }

  document.querySelectorAll('.js-coming-soon').forEach((btn) => {
    btn.addEventListener('click', showComingSoonNotice);
  });

  if (popoverClose && popover) {
    popoverClose.addEventListener('click', () => {
      popover.classList.remove('open');
      clearTimeout(popoverTimer);
    });
  }

  // Build support address strictly inside click handler from char codes
  const _c = [106, 121, 99, 46, 116, 101, 115, 116, 46, 106, 121, 99, 64, 103, 109, 97, 105, 108, 46, 99, 111, 109];
  document.querySelectorAll('.js-contact-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const recipient = String.fromCharCode(..._c);
      const subject = encodeURIComponent(btn.dataset.subject || 'PlayRoot Support');
      window.location.href = `mailto:${recipient}?subject=${subject}`;
    });
  });

  // ------------------------------------------------------------------------
  // 4. Pure-Intonation C-E-G Xylophone Chimes (Mirrors CelebrationSound.swift)
  // ------------------------------------------------------------------------
  let audioCtx = null;
  // C5, E5, G5, C6 pure just-intonation ratios (1, 5/4, 3/2, 2)
  const CHORD_FREQS = [523.25, 654.06, 784.88, 1046.5];

  function playGentleChime(stepIndex = 0) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const freq = CHORD_FREQS[stepIndex % CHORD_FREQS.length];

      const osc = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);

      const gain2 = audioCtx.createGain();
      gain2.gain.setValueAtTime(0.06, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.52);

      osc.connect(gain);
      osc2.connect(gain2);
      gain2.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.56);
      osc2.stop(now + 0.56);
    } catch (_) {
      // Audio playback blocked or unavailable; fail silently
    }
  }

  function playTriadFinale() {
    [0, 1, 2, 3].forEach((idx) => {
      setTimeout(() => playGentleChime(idx), idx * 120);
    });
  }

  // ------------------------------------------------------------------------
  // 5. Interactive Accordion-Fold Habitat Stage & Sun-Moon Dial
  // ------------------------------------------------------------------------
  const habitatStage = document.getElementById('habitat-stage');
  if (habitatStage) {
    const worldTabs = document.querySelectorAll('.world-tab');
    const worldScenes = document.querySelectorAll('.world-scene');
    const dialButtons = document.querySelectorAll('.dial-btn');
    const hudGreeting = document.getElementById('hud-greeting');
    const hudChapter = document.getElementById('hud-chapter');

    const noteThumb = document.getElementById('field-note-thumb');
    const noteSpecies = document.getElementById('field-note-species');
    const noteCitation = document.getElementById('field-citation');
    const noteText = document.getElementById('field-note-text');
    const carePill = document.getElementById('care-pill');

    const PERIOD_GREETINGS = {
      dawn: 'Dawn · Animals are waking up across their habitats',
      day: 'Daytime · Diurnal friends are foraging; night creatures rest',
      dusk: 'Evening · Twilight animals are stepping out to feed',
      night: 'Night · Nocturnal shifts begin under warm moonlight'
    };

    const WORLD_META = {
      rainforest: { chapter: 'Ch. 1 · Neotropical Rainforest', defaultAnimal: 'sloth' },
      salt_lagoon: { chapter: 'Ch. 2 · Caribbean Salt Lagoon', defaultAnimal: 'flamingo' },
      fields: { chapter: 'Ch. 3 · Flower Meadow', defaultAnimal: 'honeybee' },
      outback: { chapter: 'Ch. 4 · Australian Outback', defaultAnimal: 'kangaroo' }
    };

    // Exact biological schedule & verified citations from AnimalSchedule.swift + CONTENT.md
    const ANIMALS = {
      sloth: {
        name: 'Brown-throated Three-toed Sloth',
        thumb: 'assets/animals/sloth.webp',
        citation: 'F-SLO-01 · F-SLO-03',
        foodLabel: 'Cecropia leaf',
        fact: 'Wild three-toed sloths sleep ~9.6 hours a day (about the same as a preschooler!) and dine slowly on Cecropia leaves.',
        schedule: { dawn: 'drowsy', day: 'drowsy', dusk: 'awake', night: 'awake' },
        wakeHint: 'awake',
        sleepMsg: 'Sloth is taking a slow nap in the Cecropia tree.'
      },
      flamingo: {
        name: 'American Flamingo',
        thumb: 'assets/animals/flamingo-feeding.webp',
        citation: 'F-FLA-04 · F-FLA-01',
        foodLabel: 'Brine shrimp',
        fact: 'Flamingos feed with heads upside down to filter brine shrimp and algae—their pink feathers build up over 2–3 years from diet, never from a single meal.',
        schedule: { dawn: 'awake', day: 'awake', dusk: 'awake', night: 'away' },
        wakeHint: 'day',
        sleepMsg: 'Flamingo’s nighttime routine isn’t verified in our research—so we don’t guess. Turn the dial to Daytime to visit!'
      },
      raccoon: {
        name: 'Crab-eating Raccoon',
        thumb: 'assets/animals/raccoon.webp',
        citation: 'F-RAC-05 · F-RAC-06',
        foodLabel: 'Letter shell',
        fact: 'Not washing food! Crab-eating raccoons use ultra-sensitive front paws to feel underwater for crabs. Notice their eye mask stops before the ears.',
        schedule: { dawn: 'resting', day: 'asleep', dusk: 'awake', night: 'awake' },
        wakeHint: 'night',
        sleepMsg: 'Shh… In the daytime, Crab-eating Raccoon curls up in mangrove branches. Peek at Dusk or Night!'
      },
      honeybee: {
        name: 'Western Honey Bee',
        thumb: 'assets/animals/honeybee.webp',
        citation: 'F-BEE-04 · F-BEE-08',
        foodLabel: 'Flower nectar',
        fact: 'Bees gather nectar by day, groom antennae with front-leg brushes, and perform a figure-eight waggle dance in the hive to guide nestmates.',
        schedule: { dawn: 'awake', day: 'awake', dusk: 'resting', night: 'asleep' },
        wakeHint: 'day',
        sleepMsg: 'At dusk and night, Honey Bee rests inside the wooden hive—light is too dim to navigate.'
      },
      hamster: {
        name: 'Syrian Hamster',
        thumb: 'assets/animals/hamster.webp',
        citation: 'F-HAM-01 · F-HAM-03',
        foodLabel: 'Sunflower seed',
        fact: 'Wild Syrian hamsters emerge around dusk near legume fields, tucking seeds into cheek pouches that stretch past their shoulders back to their burrow larder.',
        schedule: { dawn: 'awake', day: 'asleep', dusk: 'awake', night: 'awake' },
        wakeHint: 'dusk',
        sleepMsg: 'Shh… Hamster sleeps underground in its burrow during the daytime. Turn the dial to Dusk or Night!'
      },
      kangaroo: {
        name: 'Red Kangaroo',
        thumb: 'assets/animals/kangaroo.webp',
        citation: 'F-KAN-03 · F-KAN-07',
        foodLabel: 'Grass bunch',
        fact: 'Red kangaroos graze in the cool morning and evening, shelter in Mulga shade at midday, and balance on their muscular tail like a fifth leg.',
        schedule: { dawn: 'awake', day: 'resting', dusk: 'awake', night: 'drowsy' },
        wakeHint: 'dusk',
        sleepMsg: 'Midday is too hot in the Outback—Kangaroo rests in Mulga tree shade until Dusk.'
      }
    };

    let currentWorld = 'rainforest';
    let currentPeriod = 'day';
    let careCount = 0;

    function updateFieldNote(animalId, customOverride = null) {
      const data = ANIMALS[animalId];
      if (!data) return;
      noteThumb.src = data.thumb;
      noteThumb.alt = data.name;
      noteSpecies.textContent = data.name;
      noteCitation.textContent = data.citation;
      noteText.textContent = customOverride || data.fact;
    }

    function refreshActorsForPeriod() {
      document.querySelectorAll('.stage-actor-wrap').forEach((wrap) => {
        const id = wrap.dataset.animal;
        const info = ANIMALS[id];
        if (!info) return;
        const state = info.schedule[currentPeriod];
        const canInteract = state === 'awake' || state === 'drowsy';
        const btn = wrap.querySelector('.actor-btn');
        const img = btn ? btn.querySelector('img') : null;
        const sticker = wrap.querySelector('.care-sticker');
        const zzz = wrap.querySelector('.sleep-zzz');

        wrap.classList.toggle('away', state === 'away');

        if (btn) {
          btn.classList.toggle('asleep-dim', !canInteract);
          btn.setAttribute('aria-label', `${info.name} (${state})`);
        }

        // Dynamic pose swaps based on real biology!
        if (img) {
          if (id === 'flamingo') {
            img.src = currentPeriod === 'day' ? 'assets/animals/flamingo-feeding.webp' : 'assets/animals/flamingo.webp';
          } else if (id === 'raccoon') {
            if (state === 'asleep' || state === 'resting') {
              img.src = 'assets/animals/raccoon-sleeping.webp';
            } else if (currentPeriod === 'night') {
              img.src = 'assets/animals/raccoon-feeling.webp';
            } else {
              img.src = 'assets/animals/raccoon.webp';
            }
          }
        }

        if (sticker) sticker.hidden = !canInteract;
        if (zzz) {
          zzz.hidden = canInteract || state === 'away';
          if (state === 'resting') zzz.textContent = 'resting…';
          else zzz.textContent = 'Zzz…';
        }
      });

      // Keep night-absent Flamingo note clear if Salt Lagoon is open at night
      if (currentWorld === 'salt_lagoon' && currentPeriod === 'night') {
        updateFieldNote('raccoon');
      }
    }

    function setWorld(worldId) {
      currentWorld = worldId;
      worldTabs.forEach((tab) => {
        tab.setAttribute('aria-selected', String(tab.dataset.world === worldId));
      });
      worldScenes.forEach((scene) => {
        scene.classList.toggle('active', scene.dataset.world === worldId);
      });
      const meta = WORLD_META[worldId];
      if (hudChapter && meta) hudChapter.textContent = meta.chapter;
      const defaultAnimal = (worldId === 'salt_lagoon' && currentPeriod === 'night') ? 'raccoon' : meta.defaultAnimal;
      updateFieldNote(defaultAnimal);
    }

    function setPeriod(period) {
      currentPeriod = period;
      habitatStage.dataset.period = period;
      dialButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.period === period));
        btn.classList.remove('dial-pulse');
      });
      if (hudGreeting) hudGreeting.textContent = PERIOD_GREETINGS[period];
      refreshActorsForPeriod();
    }

    worldTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        playGentleChime(0);
        setWorld(tab.dataset.world);
      });
    });

    dialButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        playGentleChime(1);
        setPeriod(btn.dataset.period);
      });
    });

    // Interactive Feeding / Care Tap
    function handleAnimalCare(wrap) {
      const id = wrap.dataset.animal;
      const info = ANIMALS[id];
      if (!info) return;
      const state = info.schedule[currentPeriod];
      const canInteract = state === 'awake' || state === 'drowsy';

      if (!canInteract) {
        updateFieldNote(id, info.sleepMsg);
        // Pulse the wake-up dial button just like PlayRoot's dial whisper!
        const targetDial = document.querySelector(`.dial-btn[data-period="${info.wakeHint}"]`);
        if (targetDial) {
          targetDial.classList.remove('dial-pulse');
          void targetDial.offsetWidth;
          targetDial.classList.add('dial-pulse');
        }
        return;
      }

      careCount += 1;
      if (careCount % 3 === 0) {
        playTriadFinale();
      } else {
        playGentleChime(careCount % 3);
      }

      if (carePill) {
        carePill.textContent = `${careCount} care ${careCount === 1 ? 'moment' : 'moments'}`;
      }

      updateFieldNote(id);

      // Show joyful floating sticker feedback
      const toast = document.createElement('div');
      toast.className = 'care-fly-toast';
      toast.textContent = id === 'raccoon' ? 'Matched!' : `+1 ${info.foodLabel}`;
      wrap.appendChild(toast);
      setTimeout(() => toast.remove(), 1400);
    }

    document.querySelectorAll('.stage-actor-wrap').forEach((wrap) => {
      const btn = wrap.querySelector('.actor-btn');
      const sticker = wrap.querySelector('.care-sticker');
      if (btn) btn.addEventListener('click', () => handleAnimalCare(wrap));
      if (sticker) {
        sticker.addEventListener('click', (e) => {
          e.stopPropagation();
          handleAnimalCare(wrap);
        });
      }
    });

    // Subtle Gyroscope-Inspired Pointer Parallax (Disabled under Reduced Motion)
    if (!prefersReducedMotion) {
      habitatStage.addEventListener('pointermove', (e) => {
        const rect = habitatStage.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        const activeScene = habitatStage.querySelector('.world-scene.active');
        if (!activeScene) return;
        activeScene.querySelectorAll('.parallax-layer').forEach((layer) => {
          const depth = parseFloat(layer.dataset.depth || '0');
          layer.style.transform = `translate3d(${(-nx * depth).toFixed(1)}px, ${(-ny * depth * 0.55).toFixed(1)}px, 0)`;
        });
      });

      habitatStage.addEventListener('pointerleave', () => {
        habitatStage.querySelectorAll('.parallax-layer').forEach((layer) => {
          layer.style.transform = 'translate3d(0, 0, 0)';
        });
      });
    }

    // Initialize default state
    setPeriod('day');
    setWorld('rainforest');
  }

  // ------------------------------------------------------------------------
  // 6. Interactive Four-Line Watercolor Tracing Studio (S s, A a, B b)
  //    (Authentic top, dashed midline, baseline, & descender guides)
  // ------------------------------------------------------------------------
  const traceSvg = document.getElementById('trace-svg');
  const traceCanvas = document.getElementById('trace-canvas');
  if (traceSvg && traceCanvas) {
    const traceTabs = document.querySelectorAll('.trace-tab');
    const replayBtn = document.getElementById('trace-replay-btn');
    const buddyImg = document.getElementById('trace-buddy-img');
    const buddyLabel = document.getElementById('trace-buddy-label');

    // Four-line notebook y-coordinates inside 480x300 viewBox:
    // Top: 58, Midline: 138, Baseline: 218, Descender: 266
    const TRACE_DATA = {
      S: {
        buddy: 'assets/letters/sloth.webp',
        name: 'Sloth',
        strokes: [
          // Uppercase S (1 continuous stroke from top-right curve)
          { d: 'M 192 84 C 184 56 124 54 122 92 C 120 130 198 134 196 178 C 194 218 130 222 118 192', start: [192, 84], num: '1', delay: 0 },
          // Lowercase s (1 continuous stroke between midline 138 and baseline 218)
          { d: 'M 332 154 C 326 138 286 136 286 158 C 286 178 334 180 334 200 C 334 220 290 222 282 204', start: [332, 154], num: '1', delay: 0.7 }
        ]
      },
      A: {
        buddy: 'assets/letters/ant.webp',
        name: 'Ant',
        strokes: [
          // Uppercase A (Learning Without Tears: slant left, slant right, across)
          { d: 'M 152 60 L 106 216', start: [152, 60], num: '1', delay: 0 },
          { d: 'M 152 60 L 198 216', start: [152, 60], num: '2', delay: 0.45 },
          { d: 'M 122 158 L 182 158', start: [122, 158], num: '3', delay: 0.85 },
          // Lowercase a (Neuhaus continuous: around, up, down)
          { d: 'M 334 156 C 326 134 282 136 282 178 C 282 218 326 220 334 196 L 334 140 L 334 216', start: [334, 156], num: '1', delay: 1.15 }
        ]
      },
      B: {
        buddy: 'assets/letters/honeybee.webp',
        name: 'Bee',
        strokes: [
          // Uppercase B (down, hop to top, two bumps)
          { d: 'M 122 60 L 122 216', start: [122, 60], num: '1', delay: 0 },
          { d: 'M 122 62 L 166 62 C 198 62 198 134 162 136 L 122 136 L 170 136 C 206 136 206 216 168 216 L 122 216', start: [122, 62], num: '2', delay: 0.45 },
          // Lowercase b (Neuhaus continuous: down, up, around)
          { d: 'M 284 60 L 284 216 M 284 166 C 292 134 342 136 342 178 C 342 218 294 220 284 196', start: [284, 60], num: '1', delay: 1.0 }
        ]
      }
    };

    let currentLetter = 'S';
    const ctx = traceCanvas.getContext('2d');
    let isDrawing = false;

    function resizeCanvas() {
      const rect = traceCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      traceCanvas.width = Math.max(1, Math.round(rect.width * dpr));
      traceCanvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }

    function clearDrawing() {
      ctx.clearRect(0, 0, traceCanvas.width, traceCanvas.height);
    }

    function renderTraceLetter(letter) {
      currentLetter = letter;
      const spec = TRACE_DATA[letter] || TRACE_DATA.S;
      if (buddyImg) {
        buddyImg.src = spec.buddy;
        buddyImg.alt = spec.name;
      }
      if (buddyLabel) {
        buddyLabel.textContent = `${spec.name} · Trace with finger or mouse`;
      }

      // Build clean four-line notebook SVG
      let svgHtml = `
        <!-- Four-Line English Notebook Guides -->
        <line x1="28" y1="58" x2="452" y2="58" stroke="#D3BC8E" stroke-width="1.4"/>
        <line x1="28" y1="138" x2="452" y2="138" stroke="#B5C6BD" stroke-width="1.4" stroke-dasharray="6 6"/>
        <line x1="28" y1="218" x2="452" y2="218" stroke="#C7684A" stroke-width="1.6" stroke-opacity="0.72"/>
        <line x1="28" y1="266" x2="452" y2="266" stroke="#E6DCCB" stroke-width="1.2" stroke-dasharray="3 5"/>
        <g font-family="Nunito, sans-serif" font-size="9.5" font-weight="700" fill="#8C6E5D">
          <text x="32" y="52">Top</text>
          <text x="32" y="132">Mid</text>
          <text x="32" y="212">Base</text>
        </g>
      `;

      // Base soft cream track + animated watercolor stroke + start dot badges
      spec.strokes.forEach((s) => {
        svgHtml += `
          <path d="${s.d}" fill="none" stroke="#EFE7D6" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${s.d}" fill="none" stroke="#D3BC8E" stroke-width="2" stroke-dasharray="5 6" stroke-linecap="round"/>
          <path d="${s.d}" class="trace-ink-animated" style="animation-delay:${s.delay}s" fill="none" stroke="#6A5AA8" stroke-opacity="0.72" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="${s.start[0]}" cy="${s.start[1]}" r="9.5" fill="#3F7350" stroke="#FFFDF7" stroke-width="2"/>
          <text x="${s.start[0]}" y="${s.start[1] + 3.5}" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="10.5" font-weight="700" fill="#FFFDF7">${s.num}</text>
        `;
      });

      traceSvg.innerHTML = svgHtml;
      clearDrawing();
    }

    function getPointerPos(e) {
      const rect = traceCanvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    traceCanvas.addEventListener('pointerdown', (e) => {
      traceCanvas.setPointerCapture(e.pointerId);
      isDrawing = true;
      const p = getPointerPos(e);
      ctx.strokeStyle = 'rgba(63, 115, 80, 0.78)';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    });

    traceCanvas.addEventListener('pointermove', (e) => {
      if (!isDrawing) return;
      const p = getPointerPos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });

    function finishStroke() {
      if (!isDrawing) return;
      isDrawing = false;
      ctx.closePath();
      playGentleChime(2);
    }

    traceCanvas.addEventListener('pointerup', finishStroke);
    traceCanvas.addEventListener('pointercancel', finishStroke);

    traceTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        traceTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
        playGentleChime(0);
        renderTraceLetter(tab.dataset.letter);
      });
    });

    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        playGentleChime(1);
        renderTraceLetter(currentLetter);
      });
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    renderTraceLetter('S');
  }

  // ------------------------------------------------------------------------
  // 7. Gentle Goodbye Interactive Sunset Preview
  // ------------------------------------------------------------------------
  const goodbyeCard = document.getElementById('goodbye-card');
  if (goodbyeCard) {
    const phaseBtns = goodbyeCard.querySelectorAll('.phase-btn');
    const quoteEl = document.getElementById('goodbye-quote');
    const stampTitle = document.getElementById('stamp-title');
    const stampSub = document.getElementById('stamp-sub');

    const PHASES = {
      play: {
        quote: '“20 minutes of gentle care by default—no timers ticking in your child’s face, just calm exploration.”',
        title: 'Happy Playtime',
        sub: 'Healthy rhythm active in Parent Zone'
      },
      sundown: {
        quote: '“The animals are getting a little tired. Let’s take care of them a little longer, then it’s time to rest.” (3 min left)',
        title: 'Warm Sunset Glow',
        sub: '1 min left: Today’s last hungry friend'
      },
      stamp: {
        quote: '“Everyone lets out a big, big yawn… The animals are all resting now. Let’s come back and see them tomorrow.”',
        title: 'Well done!',
        sub: 'Today’s animal care is all done'
      }
    };

    phaseBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.phase;
        goodbyeCard.dataset.phase = p;
        phaseBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        const data = PHASES[p];
        if (quoteEl && data) quoteEl.textContent = data.quote;
        if (stampTitle && data) stampTitle.textContent = data.title;
        if (stampSub && data) stampSub.textContent = data.sub;
        playGentleChime(p === 'stamp' ? 0 : 1);
      });
    });
  }

  // ------------------------------------------------------------------------
  // 8. Support Page FAQ Category Filtering
  // ------------------------------------------------------------------------
  const faqFilterBtns = document.querySelectorAll('.faq-filter-btn');
  const faqCards = document.querySelectorAll('.faq-card');
  if (faqFilterBtns.length && faqCards.length) {
    faqFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.cat;
        faqFilterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        faqCards.forEach((card) => {
          const match = cat === 'all' || card.dataset.cat === cat;
          card.hidden = !match;
        });
      });
    });
  }
})();
