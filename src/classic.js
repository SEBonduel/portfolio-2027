import { profile, experiences, otherJobs, education, projects, skillGroups, extras } from './data.js';
import { coverUrl } from './covers.js';
import { t, lang, setLang } from './i18n.js';
import { themeButton } from './theme.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function renderClassic(root) {
  const allSkills = skillGroups.flatMap((g) => g.items);
  const marquee = [...allSkills, ...allSkills].map((s) => `<span>${esc(s)}</span>`).join('<i>✦</i>');

  // Filtre des projets : nombre de projets par techno, dans l'ordre du plus au moins utilisé
  const techCount = new Map();
  for (const p of projects) for (const s of new Set(p.stack.map(techKey))) techCount.set(s, (techCount.get(s) || 0) + 1);
  const techs = [...techCount].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  root.innerHTML = `
  <nav class="c-nav">
    <a class="logo" href="#/" aria-label="${t('Retour à l’accueil', 'Back to home')}">SD<i>.</i></a>
    <div class="c-nav-links">
      <a href="#parcours">${t('Parcours', 'Experience')}</a><a href="#projets">${t('Projets', 'Projects')}</a><a href="#competences">${t('Compétences', 'Skills')}</a><a href="#contact">Contact</a>
    </div>
    <div class="c-nav-cta">
      <a class="btn small c-nav-cv" href="/cv.html" target="_blank">CV</a>
      ${themeButton()}
      <button class="btn small c-lang" type="button" aria-label="${t('Passer le site en anglais', 'Switch the site to French')}">${lang === 'fr' ? 'EN' : 'FR'}</button>
      <a class="btn small primary" href="#/monde">${t('Mode aventure', 'Adventure mode')} <span aria-hidden="true">▸</span></a>
    </div>
  </nav>

  <header class="c-hero">
    <div class="c-hero-text">
      <p class="eyebrow reveal"><i class="dot"></i>${esc(profile.status)}</p>
      <h1 class="reveal"><span>${esc(profile.first)}</span><span>${esc(profile.last)}<i>.</i></span></h1>
      <p class="c-role reveal">${esc(profile.title)}. ${t('Je conçois des applications web de bout en bout, du premier croquis à la mise en ligne.', 'I build web applications end to end, from the first sketch to going live.')}</p>
      <div class="c-cta reveal">
        <a class="btn primary" href="#contact">${t('Me contacter', 'Contact me')}</a>
        <a class="btn" href="/cv.html" target="_blank">${t('Voir le CV ↗', 'View CV ↗')}</a>
      </div>
    </div>
    <figure class="c-photo reveal">
      <img src="/profile.jpg" alt="${t('Portrait de Sébastien Demange', 'Portrait of Sébastien Demange')}" width="400" height="400" />
      <figcaption>${esc(profile.location)}</figcaption>
    </figure>
  </header>

  <div class="c-marquee" aria-hidden="true"><div>${marquee}<i>✦</i></div></div>

  <section class="c-section c-about" id="a-propos">
    <h2 class="c-label reveal">${t('À propos', 'About')}</h2>
    <div>
      <p class="c-big reveal">${esc(profile.about[0])}</p>
      <div class="c-cols reveal">${profile.about.slice(1).map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      <ul class="c-facts reveal">
        ${extras.hobbies.map((h) => `<li>${esc(h)}</li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="c-section" id="parcours">
    <h2 class="c-label reveal">${t('Expérience', 'Experience')}</h2>
    ${frise()}
    <ol class="c-rows">
      ${experiences
        .map(
          (e, i) => `<li class="reveal" id="xp-${i}" tabindex="-1">
          <span class="c-when">${esc(e.period)}</span>
          <div><h3>${esc(e.role)}</h3><p class="c-where">${[e.company, e.type, e.place].filter(Boolean).map(esc).join(' · ')}</p><p>${esc(e.text)}</p>
          ${e.tags ? `<ul class="chips">${e.tags.map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>` : ''}</div></li>`,
        )
        .join('')}
    </ol>
    <details class="c-more reveal">
      <summary>${t(`Avant le développement, ${otherJobs.length} autres expériences`, `Before development, ${otherJobs.length} other jobs`)}</summary>
      <ol class="c-rows compact">
        ${otherJobs.map((e, i) => `<li id="job-${i}" tabindex="-1"><span class="c-when">${esc(e.period)}</span><div><h3>${esc(e.role)}</h3><p class="c-where">${esc(e.company)}</p>${e.text ? `<p>${esc(e.text)}</p>` : ''}</div></li>`).join('')}
      </ol>
    </details>
  </section>

  <section class="c-section" id="formation">
    <h2 class="c-label reveal">${t('Formation', 'Education')}</h2>
    <ol class="c-rows">
      ${education.map((e, i) => `<li class="reveal" id="edu-${i}" tabindex="-1"><span class="c-when">${esc(e.period)}</span><div><h3>${esc(e.title)}</h3><p class="c-where">${esc(e.school)}</p>${e.note ? `<p>${esc(e.note)}</p>` : ''}</div></li>`).join('')}
    </ol>
  </section>

  <section class="c-section c-projects" id="projets">
    <h2 class="c-label reveal">${t('Projets', 'Projects')}</h2>
    <div>
    <div class="c-filter reveal" role="group" aria-label="${t('Filtrer les projets par technologie', 'Filter projects by technology')}">
      <button type="button" data-tech="" aria-pressed="true">${t('Tout', 'All')} <span>${projects.length}</span></button>
      ${techs.map(([name, n]) => `<button type="button" data-tech="${esc(name)}" aria-pressed="false">${esc(name)} <span>${n}</span></button>`).join('')}
    </div>
    <p class="c-filter-status" role="status" aria-live="polite"></p>
    <div class="c-grid">
      ${projects
        .map(
          (p) => `<${p.offline ? 'div' : `a href="${p.url}" target="_blank" rel="noopener"`} class="c-card reveal" data-tech="${esc(p.stack.map(techKey).join('|'))}">
          <div class="c-cover"><img data-cover="${p.id}" alt="" /></div>
          <div class="c-card-body"><h3>${esc(p.name)} <span>${p.offline ? t('hors ligne', 'offline') : '↗'}</span></h3><p>${esc(p.text)}</p>
          <ul class="chips">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>
        </${p.offline ? 'div' : 'a'}>`,
        )
        .join('')}
    </div>
    </div>
  </section>

  <section class="c-dark" id="competences">
    <div class="c-section">
      <h2 class="c-label reveal">${t('Compétences', 'Skills')}</h2>
      <div class="c-skills">
        ${skillGroups.map((g) => `<div class="reveal" style="--c:${g.color}"><h3>${esc(g.name)}</h3><ul>${g.items.map((s) => skillItem(s, techCount.get(techKey(s)))).join('')}</ul></div>`).join('')}
      </div>
      <p class="c-skills-hint reveal">${t('Les technos suivies d’un chiffre mènent aux projets qui les utilisent.', 'Technologies followed by a number lead to the projects that use them.')}</p>
      <div class="c-extras">
        <div class="reveal"><h3>${t('Langues', 'Languages')}</h3><ul>${extras.languages.map((l) => `<li>${esc(l.name)} <span>${esc(l.level)}</span></li>`).join('')}</ul></div>
        <div class="reveal"><h3>${t('Savoir-être', 'Soft skills')}</h3><ul>${extras.soft.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>
        <div class="reveal"><h3>${t('Mobilité', 'Mobility')}</h3><ul><li>${esc(extras.mobility)}</li><li>${t('Disponible pour des déplacements', 'Happy to travel for work')}</li></ul></div>
      </div>
    </div>
  </section>

  <section class="c-section c-contact" id="contact">
    <p class="eyebrow reveal">Contact</p>
    <h2 class="reveal">${t('On en discute&nbsp;?', 'Shall we talk?')}</h2>
    <a class="c-mail reveal" href="mailto:${profile.email}">${esc(profile.email)}</a>
    <form class="c-form reveal" name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" novalidate>
      <input type="hidden" name="form-name" value="contact" />
      <p class="c-hp"><label>${t('Ne pas remplir', 'Leave empty')} <input name="bot-field" tabindex="-1" autocomplete="off" /></label></p>
      <div class="c-form-row">
        <label><span>${t('Votre nom', 'Your name')}</span><input name="name" type="text" autocomplete="name" required maxlength="80" /></label>
        <label><span>${t('Votre e-mail', 'Your email')}</span><input name="email" type="email" autocomplete="email" required maxlength="120" /></label>
      </div>
      <label><span>${t('Votre message', 'Your message')}</span><textarea name="message" rows="5" required maxlength="3000"></textarea></label>
      <div class="c-form-foot">
        <button class="btn primary" type="submit">${t('Envoyer le message', 'Send message')}</button>
        <p class="c-form-status" role="status" aria-live="polite"></p>
      </div>
    </form>
    <div class="c-cta reveal">
      <a class="btn" href="${profile.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>
      <a class="btn" href="${profile.github}" target="_blank" rel="noopener">GitHub ↗</a>
      <a class="btn" href="/cv.html" target="_blank">CV ↗</a>
      <a class="btn primary" href="#/monde">${t('Essayer le mode aventure ▸', 'Try adventure mode ▸')}</a>
    </div>
  </section>

  <footer class="c-footer"><span>Portfolio 2027 · ${esc(profile.name)}</span><a class="c-pill" href="#/coulisses"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${t('Comment ce site est fait', 'How this site is built')}</a><span>${t('Conçu et développé à Metz', 'Designed and built in Metz')}</span></footer>`;

  // Affiches des projets (générées une fois les polices prêtes)
  document.fonts.ready.then(() => {
    for (const img of root.querySelectorAll('img[data-cover]')) {
      const p = projects.find((x) => x.id === img.dataset.cover);
      img.src = coverUrl(p);
    }
  });

  // Apparition au défilement (tout ce qui est au-dessus du bas de l'écran devient visible)
  const pending = new Set(root.querySelectorAll('.reveal'));
  let i = 0;
  for (const el of pending) el.style.setProperty('--d', `${(i++ % 4) * 60}ms`);
  let queued = false;
  const check = () => {
    queued = false;
    if (root.hidden) return;
    for (const el of pending) {
      if (el.getBoundingClientRect().top < innerHeight * 0.94) {
        el.classList.add('in');
        pending.delete(el);
      }
    }
  };
  const schedule = () => {
    if (!queued && pending.size) { queued = true; requestAnimationFrame(check); }
  };
  root.querySelector('.c-lang').addEventListener('click', () => setLang(lang === 'fr' ? 'en' : 'fr'));
  initMarquee(root.querySelector('.c-marquee'));
  initFilter(root, schedule);
  initFrise(root);
  initContactForm(root.querySelector('.c-form'));
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('hashchange', () => setTimeout(schedule, 600));
  setTimeout(schedule, 100);

  // Ancres internes : défilement doux sans toucher au routeur
  root.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').startsWith('#/')) return;
    e.preventDefault();
    root.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' });
  });
}

/* Une techno du CV et celle d'un projet peuvent porter deux noms : on les ramène au même. */
const techKey = (s) => ({ ReactJS: 'React', 'Cloudflare Workers': 'Cloudflare' })[s] || s;

const skillItem = (name, count) =>
  count
    ? `<li class="linked"><button type="button" data-tech="${esc(techKey(name))}" aria-label="${esc(name)}, ${count} ${t(count > 1 ? 'projets' : 'projet', count > 1 ? 'projects' : 'project')}">${esc(name)} <span aria-hidden="true">${count}</span></button></li>`
    : `<li>${esc(name)}</li>`;

/* Filtre des projets par techno, depuis les pastilles au-dessus de la grille ou depuis les compétences. */
function initFilter(root, onChange) {
  const buttons = [...root.querySelectorAll('.c-filter button')];
  const cards = [...root.querySelectorAll('.c-card')];
  const status = root.querySelector('.c-filter-status');
  const apply = (tech) => {
    let n = 0;
    for (const c of cards) {
      const ok = !tech || c.dataset.tech.split('|').includes(tech);
      c.hidden = !ok;
      if (ok) n++;
    }
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.tech === tech));
    status.textContent = tech ? t(`${n} ${n > 1 ? 'projets' : 'projet'} avec ${tech}`, `${n} ${n > 1 ? 'projects' : 'project'} using ${tech}`) : '';
    onChange();
  };
  root.querySelector('.c-filter').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) apply(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.tech);
  });
  root.querySelector('.c-skills').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tech]');
    if (!b) return;
    apply(b.dataset.tech);
    root.querySelector('#projets').scrollIntoView({ behavior: 'smooth' });
  });
}

/* Frise du parcours. Chaque période est un bouton qui mène à la ligne détaillée plus bas. */
const Y0 = 2019;
const Y1 = 2027.75;
const pct = (v) => ((Math.min(Y1, Math.max(Y0, v)) - Y0) / (Y1 - Y0)) * 100;

function frise() {
  const d = new Date();
  const now = d.getFullYear() + d.getMonth() / 12;
  const bar = (target, label, tag, [from, to]) => {
    const left = pct(from);
    const width = pct(to ?? now) - left;
    return `<button type="button" class="c-bar${to === null ? ' current' : ''}" style="left:${left.toFixed(2)}%;width:${width.toFixed(2)}%" data-target="${target}" title="${esc(label)}" aria-label="${esc(label)}">${width > 4.5 ? `<span>${esc(tag)}</span>` : ''}</button>`;
  };
  const lane = (name, color, items) => `<div class="c-frise-lane" style="--c:${color}"><span class="c-frise-name">${esc(name)}</span><div class="c-frise-track">${items.join('')}</div></div>`;
  const years = [];
  for (let y = Y0; y < Y1; y++) years.push(`<span style="left:${pct(y).toFixed(2)}%">${y}</span>`);
  return `<div class="c-frise reveal">
      <div class="c-frise-scroll" tabindex="0" role="group" aria-label="${t('Frise du parcours de 2019 à 2027', 'Career timeline from 2019 to 2027')}"><div class="c-frise-inner">
        <div class="c-frise-grid" aria-hidden="true">${years.join('')}<i style="left:${pct(now).toFixed(2)}%"><b>${t('Aujourd’hui', 'Today')}</b></i></div>
        ${lane(t('Développement', 'Development'), 'var(--coral)', experiences.map((e, i) => bar(`xp-${i}`, `${e.role}, ${e.company}, ${e.period}`, e.tag, e.span)))}
        ${lane(t('Formation', 'Education'), 'var(--teal)', education.map((e, i) => bar(`edu-${i}`, `${e.title}, ${e.school}, ${e.period}`, e.tag, e.span)))}
        ${lane(t('Autres emplois', 'Other jobs'), 'var(--sun)', otherJobs.flatMap((e, i) => [e.span, e.span2].filter(Boolean).map((sp) => bar(`job-${i}`, `${e.role}, ${e.company}, ${e.period}`, e.tag, sp))))}
      </div></div>
      <p class="c-frise-hint">${t('Cliquez une période pour aller à son détail.', 'Click a period to jump to its details.')}</p>
    </div>`;
}

function initFrise(root) {
  // Sur petit écran la frise défile : on l'ouvre sur les années récentes
  const scroller = root.querySelector('.c-frise-scroll');
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    scroller.scrollLeft = scroller.scrollWidth;
    seen.disconnect();
  });
  seen.observe(scroller);
  root.querySelector('.c-frise').addEventListener('click', (e) => {
    const b = e.target.closest('.c-bar');
    const row = b && root.querySelector(`#${b.dataset.target}`);
    if (!row) return;
    const box = row.closest('details');
    if (box) box.open = true;
    row.classList.add('in');
    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
    row.focus({ preventScroll: true });
    row.classList.remove('flash');
    void row.offsetWidth;
    row.classList.add('flash');
  });
}

/* Bandeau des compétences. Défile tout seul, se saisit à la souris ou au doigt, puis reprend sa vitesse. */
function initMarquee(band) {
  const track = band.firstElementChild;
  let period = 1;
  let x = 0;
  let v = 0;
  let base = 0;
  let dragging = false;
  let lastX = 0;
  let lastT = 0;
  let prev = 0;
  let visible = true;

  const measure = () => {
    period = (track.scrollWidth + parseFloat(getComputedStyle(track).columnGap || 0)) / 2;
    base = -period / 38;
    if (!dragging && Math.abs(v) < Math.abs(base)) v = base;
  };
  measure();
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) measure();
  }).observe(band);

  band.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    dragging = true;
    band.classList.add('grabbing');
    band.setPointerCapture(e.pointerId);
    lastX = e.clientX;
    lastT = performance.now();
    v = 0;
  });
  band.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dt = Math.max(1, now - lastT) / 1000;
    x += dx;
    v = v * 0.35 + (dx / dt) * 0.65;
    lastX = e.clientX;
    lastT = now;
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    band.classList.remove('grabbing');
    if (performance.now() - lastT > 120) v = 0;
    v = Math.max(-7000, Math.min(7000, v * 1.5));
  };
  band.addEventListener('pointerup', release);
  band.addEventListener('pointercancel', release);

  const frame = (now) => {
    const dt = Math.min(0.05, (now - prev) / 1000 || 0);
    prev = now;
    if (visible) {
      if (!dragging) {
        v += (base - v) * Math.min(1, dt * 0.9);
        x += v * dt;
      }
      x = ((x % period) - period) % period;
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* Formulaire de contact, envoyé à Netlify Forms sans quitter la page. */
function initContactForm(form) {
  const status = form.querySelector('.c-form-status');
  const button = form.querySelector('button');
  const say = (text, kind) => {
    status.textContent = text;
    status.dataset.kind = kind;
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      say(t('Merci de remplir les trois champs avec un e-mail valide.', 'Please fill in all three fields with a valid email.'), 'error');
      form.querySelector(':invalid')?.focus();
      return;
    }
    button.disabled = true;
    say(t('Envoi en cours…', 'Sending…'), 'pending');
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      say(t('Message envoyé, merci. Je vous réponds rapidement.', 'Message sent, thank you. I will get back to you shortly.'), 'ok');
    } catch {
      say(t('L’envoi a échoué. Écrivez-moi directement par e-mail, l’adresse est juste au-dessus.', 'Sending failed. Please email me directly, the address is just above.'), 'error');
    }
    button.disabled = false;
  });
}
