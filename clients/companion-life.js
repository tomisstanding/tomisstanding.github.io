// Small articulated movements preserve the existing pencil artwork.
(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const firstCompanions = ['somera', 'lym', 'olyra', 'nello'];
  const others = [...document.querySelectorAll('.animal')].filter(button => !firstCompanions.includes(button.dataset.id));
  const companions = [...firstCompanions.map(id => document.querySelector(`.animal[data-id='${id}']`)), ...others];
  const guide = document.querySelector('.field-guide');
  // Clips use source-image coordinates with overlap at the joints.
  const rigs = {
    "create": {"width":200,"height":159,"part":"head","moving":"M133 0H200V80L172 79L155 76L140 64L132 49Z","body":"M0 0H200V159H0Z M136 0H200V74L175 73L158 70L143 59L136 47Z","pivot":[150,67],"angles":[-7,4],"duration":2300,"behind":false},
    "olyra": {"width":199,"height":136,"part":"tail","moving":"M0 0H76V34L56 36L46 47L44 58H30L0 48Z","body":"M0 0H199V136H0Z M0 0H76V30L56 32L42 45L34 53H0Z","pivot":[43,52],"angles":[-9,7],"duration":2600,"behind":true},
    "kevins": {"width":200,"height":123,"part":"tail","moving":"M0 0H59V58L51 68L49 78L60 85L52 92H0Z","body":"M0 0H200V123H0Z M0 0H59V55L49 65L46 75L51 82L44 88H0Z","pivot":[54,81],"angles":[-8,5],"duration":2400,"behind":true},
    "koia": {"width":199,"height":187,"part":"tail","moving":"M0 0H65V58L37 66L30 77L28 90L15 88L0 80Z","body":"M0 0H199V187H0Z M0 0H65V59L35 67L24 77L18 82L0 85Z","pivot":[23,82],"angles":[-7,6],"duration":3000,"behind":true},
    "ohana-realty": {"width":198,"height":107,"part":"tail","moving":"M0 0H70V36L76 46L72 58L58 59L0 42Z","body":"M0 0H198V107H0Z M0 0H70V34L72 41L70 49L59 54H0Z","pivot":[71,48],"angles":[-8,5],"duration":2300,"behind":true},
    "oceanfoam": {"width":199,"height":175,"part":"tail","moving":"M0 0H85V52L64 59L47 66L46 79L31 80L0 69Z","body":"M0 0H199V175H0Z M0 0H84V47L65 55L42 64L38 73L30 76H0Z","pivot":[43,75],"angles":[-8,7],"duration":2600,"behind":true},
    "gigit": {"width":200,"height":159,"part":"head","moving":"M133 0H200V80L172 79L155 76L140 64L132 49Z","body":"M0 0H200V159H0Z M136 0H200V74L175 73L158 70L143 59L136 47Z","pivot":[150,67],"angles":[4,-5],"duration":2800,"behind":false},
    "ctwf": {"width":61,"height":198,"part":"head","moving":"M0 0H61V52L35 48L0 50Z","pivot":[32,48],"angles":[-9,6],"duration":3000,"behind":true,"body":"M0 0H61V198H0Z M0 0H61V44L35 40L0 42Z"},
    "jpress": {"width":199,"height":146,"part":"wings","left":"M0 45H96V146H0Z","right":"M116 45H199V146H116Z","center":"M0 0H199V45H116V146H96V45H0Z","pivot":[106,63],"scaleX":0.5,"duration":3100,"behind":true},
    "unbound": {"width":198,"height":111,"part":"head","moving":"M146 30H198V76L158 79L146 66Z","pivot":[155,65],"angles":[-10,2],"duration":4000,"behind":true,"body":"M0 0H198V111H0Z M158 30H198V76L165 77L153 66Z"},
    "tare": {"width":158,"height":199,"part":"neck","moving":"M126 0H158V89L145 101L128 100L124 90L137 81L130 59Z","pivot":[142,89],"angles":[-5,4],"duration":4200,"behind":true,"body":"M0 0H158V199H0Z M126 0H158V78L146 90L136 92L135 82L137 79L130 59Z"},
    "richwife": {"width":200,"height":128,"part":"flipper","moving":"M113 93L141 92V104H170V128H108Z","pivot":[128,101],"angles":[-8,0],"duration":2800,"behind":true,"body":"M0 0H200V128H0Z M121 100L139 97V106H170V128H116V107Z"},
    "served": {"width":199,"height":119,"part":"tail","moving":"M0 0H27V27L17 48L16 76L12 102H0Z","pivot":[21,11],"angles":[10,-4],"duration":2800,"behind":true,"body":"M0 0H199V119H0Z M0 0H21L12 36L13 72L11 102H0Z"}
  };
  const durations = { nello: 2000, somera: 3200, lym: 4200 };
  for (const [id, rig] of Object.entries(rigs)) durations[id] = rig.duration;
  let next = 0;
  let restTimer = null;
  const active = new Map();

  for (const button of companions) {
    const id = button.dataset.id;
    const original = button.querySelector('.animal-face');
    const frame = document.createElement('span');
    frame.className = 'companion-art';
    frame.setAttribute('aria-hidden', 'true');
    original.replaceWith(frame);
    if (rigs[id]) frame.innerHTML = articulatedArt(id, original.getAttribute('src'), rigs[id]);
    if (id === 'nello') {
      frame.innerHTML = `<svg viewBox="0 0 1254 1254" focusable="false">
        <defs>
          <clipPath id="rabbit-ear"><path d="M320 335L340 95L415 0H515L510 120L475 190L450 285L440 345Z"/></clipPath>
          <clipPath id="rabbit-body"><path clip-rule="evenodd" d="M0 0H1254V1254H0Z M335 305L350 95L415 0H515L510 120L475 190L450 270L435 315Z"/></clipPath>
        </defs>
        <g class="rabbit-ear"><image href="animals/nello.png" width="1254" height="1254" clip-path="url(#rabbit-ear)"/></g>
        <image class="rabbit-body" href="animals/nello.png" width="1254" height="1254" clip-path="url(#rabbit-body)"/>
      </svg>`;
    }
    if (id === 'somera') {
      frame.innerHTML = `<svg viewBox="0 0 200 128" focusable="false">
        <defs>
          <clipPath id="butterfly-left"><path d="M0 42H96V128H0Z"/></clipPath>
          <clipPath id="butterfly-right"><path d="M104 42H200V128H104Z"/></clipPath>
          <clipPath id="butterfly-center"><path d="M0 0H200V42H104V128H96V42H0Z"/></clipPath>
        </defs>
        <g class="butterfly-wing butterfly-wing-left"><image href="animals/somera.png" width="200" height="128" clip-path="url(#butterfly-left)"/></g>
        <g class="butterfly-wing butterfly-wing-right"><image href="animals/somera.png" width="200" height="128" clip-path="url(#butterfly-right)"/></g>
        <image href="animals/somera.png" width="200" height="128" clip-path="url(#butterfly-center)"/>
      </svg>`;
    }
    if (id === 'lym') {
      // shortcut: this flat drawing supports a head tilt, not a full profile turn.
      frame.innerHTML = `<svg viewBox="0 0 175 199" focusable="false">
        <defs>
          <clipPath id="owl-body"><path d="M0 0H82V53L103 58L126 62L149 66L175 72V199H0Z"/></clipPath>
          <clipPath id="owl-head"><path d="M82 0H175V84L149 78L126 74L103 70L82 65Z"/></clipPath>
        </defs>
        <image href="animals/lym.png" width="175" height="199" clip-path="url(#owl-body)"/>
        <g class="owl-head"><image href="animals/lym.png" width="175" height="199" clip-path="url(#owl-head)"/></g>
      </svg>`;
    }
    button.classList.add('has-life');
    button.addEventListener('companion-greet', () => play(button, true));
  }

  function articulatedArt(id, source, rig) {
    const image = clip => `<image href="${source}" width="${rig.width}" height="${rig.height}" clip-path="url(#${id}-${clip})"/>`;
    const clip = (name, path) => `<clipPath id="${id}-${name}"><path clip-rule="evenodd" d="${path}"/></clipPath>`;
    if (rig.part === 'wings') {
      return `<svg viewBox="0 0 ${rig.width} ${rig.height}" focusable="false">
        <defs>${clip('left', rig.left)}${clip('right', rig.right)}${clip('center', rig.center)}</defs>
        <g class="moth-wing">${image('left')}</g><g class="moth-wing moth-wing-right">${image('right')}</g>
        ${image('center')}
      </svg>`;
    }
    const body = image('body').replace('<image ', '<image class="companion-body" ');
    const joint = `<g class="companion-joint" data-motion="${rig.part}" style="transform-origin:${rig.pivot[0] / rig.width * 100}% ${rig.pivot[1] / rig.height * 100}%;--turn:${rig.angles[0]}deg;--counter:${rig.angles[1]}deg;--action-length:${rig.duration}ms">${image('moving')}</g>`;
    return `<svg viewBox="0 0 ${rig.width} ${rig.height}" focusable="false">
      <defs>${clip('body', rig.body)}${clip('moving', rig.moving)}</defs>
      ${rig.behind ? joint + body : body + joint}
    </svg>`;
  }

  function stop(button) {
    window.clearTimeout(active.get(button));
    button.classList.remove('is-living');
    active.delete(button);
  }

  function schedule(delay = 1600 + Math.random() * 700) {
    window.clearTimeout(restTimer);
    restTimer = null;
    if (document.hidden || motion.matches || !guide.hidden) return;
    restTimer = window.setTimeout(() => {
      restTimer = null;
      // Keep a few independent gestures going, even while a company note is open.
      if (active.size < 3) {
        for (let attempt = 0; attempt < companions.length; attempt++) {
          const button = companions[next];
          next = (next + 1) % companions.length;
          if (next === 0) {
            for (let i = companions.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [companions[i], companions[j]] = [companions[j], companions[i]];
            }
          }
          if (!active.has(button)) { play(button); break; }
        }
      }
      schedule();
    }, delay);
  }

  function play(button, greeting = false) {
    if (document.hidden || motion.matches || !guide.hidden || active.has(button)) return;
    if (active.size >= 3) {
      if (!greeting) return;
      stop(active.keys().next().value);
    }
    button.classList.add('is-living');
    active.set(button, window.setTimeout(() => stop(button), durations[button.dataset.id]));
  }

  function sync() {
    for (const button of active.keys()) stop(button);
    window.clearTimeout(restTimer);
    restTimer = null;
    if (!document.hidden && !motion.matches && guide.hidden) schedule(700);
  }
  // Only the full company key pauses the scene; a note should not freeze the woods.
  new MutationObserver(() => {
    if (!guide.hidden) sync();
    else schedule(700);
  }).observe(guide, { attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  sync();
})();
