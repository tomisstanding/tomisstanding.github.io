// Small articulated movements preserve the existing pencil artwork.
(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const firstCompanions = ['somera', 'lym', 'olyra', 'nello'];
  const others = [...document.querySelectorAll('.animal')].filter(button => !firstCompanions.includes(button.dataset.id));
  const companions = [...firstCompanions.map(id => document.querySelector(`.animal[data-id='${id}']`)), ...others];
  const guide = document.querySelector('.field-guide');
  const field = document.querySelector('#animal-field');
  // Clips use source-image coordinates with overlap at the joints.
  // Larger idle arcs borrow room from gestures to keep every joint within its artwork.
  const rigs = {
    "create": {"width":200,"height":159,"part":"head","moving":"M133 0H200V80L172 79L155 76L140 64L132 49Z","body":"M0 0H200V159H0Z M143 0H200V72L175 73L158 70L145 58L143 48Z","pivot":[150,67],"angles":[-8.7,3.7],"duration":3200,"behind":false,"idle":[-3.3,3.3,3.84]},
    "olyra": {"width":199,"height":136,"part":"tail","moving":"M0 0H76V34L56 36L46 47L44 58H30L0 48Z","body":"M0 0H199V136H0Z M0 0H76V30L56 32L42 45L34 53H0Z","pivot":[43,52],"angles":[-8.23,5.23],"duration":2600,"behind":true,"idle":[-5.77,5.77,2.56]},
    "kevins": {"width":200,"height":123,"part":"tail","moving":"M0 0H70V35L52 55L46 65L46 75L54 82L49 88H0Z","body":"M0 0H200V123H0Z M0 0H70V35L52 52L44 63L43 73L48 80L43 85H0Z","pivot":[54,81],"angles":[-8.05,3.88],"duration":2400,"behind":true,"idle":[-4.95,4.12,3.44]},
    "koia": {"width":199,"height":187,"part":"tail","moving":"M0 0H65V58L37 66L30 77L28 90L15 88L0 80Z","body":"M0 0H199V187H0Z M0 0H65V59L35 67L24 77L18 82L0 85Z","pivot":[23,82],"angles":[-6.88,4.88],"duration":3000,"behind":true,"head":{"part":"head","moving":"M130 0H199V66L162 65L153 62L144 61L135 55Z","hole":"M134 0H199V59L163 59L155 56L147 55L140 49Z","pivot":[147,55],"angles":[-10.7,5.7],"duration":4500,"behind":false,"idle":[-3.3,3.3,4.24]},"idle":[-4.12,4.12,3.68]},
    "ohana-realty": {"width":198,"height":107,"part":"tail","moving":"M0 0H70V36L76 46L72 58L58 59L0 42Z","body":"M0 0H198V107H0Z M0 0H70V34L72 41L70 49L59 54H0Z","pivot":[71,48],"angles":[-8.05,3.05],"duration":2300,"behind":true,"idle":[-4.95,4.95,3.04]},
    "oceanfoam": {"width":199,"height":175,"part":"tail","moving":"M0 0H85V52L64 59L47 66L46 79L31 80L0 69Z","body":"M0 0H199V175H0Z M0 0H84V47L65 55L42 64L38 73L30 76H0Z","pivot":[43,75],"angles":[-7.23,6.05],"duration":2600,"behind":true,"head":{"part":"head","moving":"M128 0H199V79L171 79Q164 80 159 78Q147 76 139 70L128 65Z","hole":"M131 0H199V76L171 76Q164 77 159 75Q148 73 141 67L131 62Z","pivot":[151,73],"angles":[-7.7,3.7],"duration":4000,"behind":false,"idle":[-3.3,3.3,3.92]},"idle":[-5.77,4.95,2.72]},
    "gigit": {"width":200,"height":159,"part":"head","moving":"M133 0H200V80L172 79L155 76L140 64L132 49Z","body":"M0 0H200V159H0Z M143 0H200V72L175 73L158 70L145 58L143 48Z","pivot":[150,67],"angles":[3.7,-5.7],"duration":3500,"behind":false,"idle":[-3.3,3.3,4.56]},
    "ctwf": {"width":61,"height":198,"part":"head","moving":"M0 0H61V52L35 48L0 50Z","pivot":[32,48],"angles":[-10.05,6.7],"duration":3600,"behind":true,"body":"M0 0H61V198H0Z M0 0H61V44L35 40L0 42Z","idle":[-4.95,3.3,3.68]},
    "jpress": {"width":199,"height":146,"part":"wings","left":"M0 45H96V146H0Z","right":"M116 45H199V146H116Z","center":"M0 0H199V45H116V146H96V45H0Z","pivot":[106,63],"scaleX":0.5,"duration":3100,"behind":true},
    "unbound": {"width":198,"height":111,"part":"head","moving":"M146 30H198V76L158 79L146 66Z","pivot":[155,65],"angles":[-11.88,2.35],"duration":4200,"behind":true,"body":"M0 0H198V111H0Z M158 30H198V76L165 77L153 66Z","idle":[-4.12,1.65,6.08]},
    "tare": {"width":158,"height":199,"part":"neck","moving":"M126 0H158V89L145 101L128 100L124 90L137 81L130 59Z","pivot":[142,89],"angles":[-5.53,3.53],"duration":4600,"behind":true,"body":"M0 0H158V199H0Z M126 0H158V78L146 90L136 92L135 82L137 79L130 59Z","idle":[-2.47,2.47,4.96]},
    "richwife": {"width":200,"height":128,"part":"flipper","moving":"M113 93L141 92V104H170V128H108Z","pivot":[128,101],"angles":[-7.88,0],"duration":3000,"behind":true,"body":"M0 0H200V128H0Z M121 100L139 97V106H170V128H116V107Z","idle":[-4.12,0.0,4.64]},
    "served": {"width":199,"height":119,"part":"tail","moving":"M0 0H27V27L17 48L16 76L12 102H0Z","pivot":[21,11],"angles":[11.7,-2.05],"duration":2800,"behind":true,"body":"M0 0H199V119H0Z M0 0H21L12 36L13 72L11 102H0Z","idle":[-4.95,3.3,4.08]}
  };
  const durations = { nello: 2400, somera: 3200, lym: 4600 };
  for (const [id, rig] of Object.entries(rigs)) durations[id] = Math.max(rig.duration, rig.head?.duration || 0);
  let next = 0;
  let restTimer = null;
  const active = new Map();
  const reactions = new Map();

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
    if (id === 'tare') {
      const neck = frame.querySelector('[data-motion="neck"]');
      const paper = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      paper.classList.add('ostrich-paper');
      paper.setAttribute('d', "M134 7Q137 4 141 7L146 10L152 12L145 15L138 18Q138 25 141 34L146 49Q150 57 152 61L150 69Q149 75 145 80L139 88L133 94L127 91Q132 80 137 73Q141 68 142 61L141 53L136 39L133 26Q131 14 134 7Z");
      paper.setAttribute('clip-path', 'url(#tare-moving)');
      neck.prepend(paper);
      const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
      filter.id = 'tare-neck-ink';
      filter.innerHTML = '<feComponentTransfer><feFuncR type="linear" slope="0"/><feFuncG type="linear" slope="0"/><feFuncB type="linear" slope="0"/><feFuncA type="gamma" amplitude="1" exponent="0.6" offset="0"/></feComponentTransfer>';
      frame.querySelector('defs').append(filter);
    }
    addIdleMotion(frame, id, companions.indexOf(button));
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
    const parts = [{...rig, clip: 'moving'}, ...(rig.head ? [{...rig.head, clip: 'head'}] : [])];
    const body = image('body').replace('<image ', '<image class="companion-body" ');
    const joint = part => `<g class="companion-joint" data-motion="${part.part}" style="transform-origin:${part.pivot[0] / rig.width * 100}% ${part.pivot[1] / rig.height * 100}%;--turn:${part.angles[0]}deg;--counter:${part.angles[1]}deg;--action-length:${part.duration}ms">${image(part.clip)}</g>`;
    return `<svg viewBox="0 0 ${rig.width} ${rig.height}" focusable="false">
      <defs>${clip('body', rig.body + (rig.head?.hole || ''))}${parts.map(part => clip(part.clip, part.moving)).join('')}</defs>
      ${parts.filter(part => part.behind).map(joint).join('')}${body}${parts.filter(part => !part.behind).map(joint).join('')}
    </svg>`;
  }

  function addIdleMotion(frame, id, index) {
    const special = {lym: [-4.95, 4.95, 5.12], nello: [-4.12, 1.65, 3.28]};
    const origins = {'owl-head': '73% 36%', 'rabbit-ear': '32.3% 25.9%', 'butterfly-wing': '50% 57%', 'moth-wing': '53.27% 43.15%'};
    const joints = frame.querySelectorAll('.companion-joint, .owl-head, .rabbit-ear, .butterfly-wing, .moth-wing');
    joints.forEach((joint, jointIndex) => {
      const wing = joint.classList.contains('butterfly-wing') || joint.classList.contains('moth-wing');
      const type = joint.dataset.motion || (wing ? 'wing' : id === 'nello' ? 'ear' : 'head');
      const rig = rigs[id];
      const settings = (type === 'head' && rig?.head ? rig.head : rig)?.idle || special[id];
      const seconds = wing ? (id === 'somera' ? .65 : 1.15) : settings[2];
      const idle = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      idle.classList.add('companion-idle');
      idle.dataset.idleMotion = type;
      idle.style.transformOrigin = joint.style.transformOrigin || origins[Object.keys(origins).find(name => joint.classList.contains(name))];
      idle.style.setProperty('--idle-duration', `${seconds}s`);
      const phase = ((index * .618 + (wing ? 0 : jointIndex * .29)) % 1) * seconds;
      idle.style.setProperty('--idle-delay', `${-phase + (wing && jointIndex === 1 ? .025 : 0)}s`);
      if (wing) idle.style.setProperty('--idle-fold', id === 'somera' ? '.45' : '.55');
      else {
        idle.style.setProperty('--idle-from', `${settings[0]}deg`);
        idle.style.setProperty('--idle-to', `${settings[1]}deg`);
      }
      idle.append(...joint.childNodes);
      joint.append(idle);
    });
  }

  function stop(button) {
    window.clearTimeout(active.get(button));
    window.clearTimeout(reactions.get(button));
    reactions.delete(button);
    button.classList.remove('is-living', 'is-listening');
    button.style.removeProperty('--listen-turn');
    active.delete(button);
  }

  function queueReaction(source) {
    const flutter = ['somera', 'jpress'].includes(source.dataset.id);
    if (!flutter && (!source.querySelector('[data-motion="tail"]') || Math.random() > .55)) return;
    reactions.set(source, window.setTimeout(() => {
      reactions.delete(source);
      if (!active.has(source) || active.size >= 3 || document.hidden || motion.matches || !guide.hidden) return;
      const origin = source.getBoundingClientRect();
      let closest = null;
      let distance = Math.min(window.innerWidth, window.innerHeight) * .45;
      for (const button of companions) {
        if (button === source || active.has(button) || !button.querySelector('.owl-head, .rabbit-ear, [data-motion="head"], [data-motion="neck"]')) continue;
        const bounds = button.getBoundingClientRect();
        const separation = Math.hypot(bounds.x + bounds.width / 2 - origin.x - origin.width / 2, bounds.y + bounds.height / 2 - origin.y - origin.height / 2);
        if (separation < distance) { closest = button; distance = separation; }
      }
      if (!closest) return;
      const rig = rigs[closest.dataset.id];
      const angles = (rig?.head || rig)?.angles || (closest.dataset.id === 'lym' ? [-13.05, 9.05] : [-7.88, 3.35]);
      const target = closest.getBoundingClientRect();
      const transform = getComputedStyle(closest.querySelector('.companion-art')).transform;
      const mirrored = transform !== 'none' && new DOMMatrix(transform).a < 0;
      const direction = (origin.x + origin.width / 2 < target.x + target.width / 2 ? -1 : 1) * (mirrored ? -1 : 1);
      const turn = angles.find(angle => Math.sign(angle) === direction) ?? angles[0];
      // A reaction is one gesture, never another call through the chain.
      if (play(closest, false, true)) closest.style.setProperty('--listen-turn', `${turn}deg`);
    }, 550));
  }

  function schedule(delay = 1100 + Math.random() * 600) {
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

  function play(button, greeting = false, listening = false) {
    if (document.hidden || motion.matches || !guide.hidden || active.has(button)) return;
    // A greeting may overlap briefly; never snap another animal out of its pose.
    if (active.size >= (greeting ? 4 : 3)) return;
    button.classList.toggle('is-listening', listening);
    button.classList.add('is-living');
    active.set(button, window.setTimeout(() => stop(button), durations[button.dataset.id]));
    if (!listening) queueReaction(button);
    return true;
  }

  function updateIdleState() {
    field.classList.toggle('is-idle-paused', document.hidden || motion.matches || !guide.hidden);
  }

  function sync() {
    updateIdleState();
    for (const button of active.keys()) stop(button);
    window.clearTimeout(restTimer);
    restTimer = null;
    if (!document.hidden && !motion.matches && guide.hidden) schedule(700);
  }
  // Only the full company key pauses the scene; a note should not freeze the woods.
  new MutationObserver(() => {
    updateIdleState();
    if (!guide.hidden) sync();
    else schedule(700);
  }).observe(guide, { attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  sync();
})();
