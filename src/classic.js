import { profile, experiences, otherJobs, education, projects, skillGroups, extras } from './data.js';
import { coverUrl } from './covers.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function renderClassic(root) {
  const allSkills = skillGroups.flatMap((g) => g.items);
  const marquee = [...allSkills, ...allSkills].map((s) => `<span>${esc(s)}</span>`).join('<i>✦</i>');

  root.innerHTML = `
  <nav class="c-nav">
    <a class="logo" href="#/" aria-label="Retour à l’accueil">SD<i>.</i></a>
    <div class="c-nav-links">
      <a href="#parcours">Parcours</a><a href="#projets">Projets</a><a href="#competences">Compétences</a><a href="#contact">Contact</a>
    </div>
    <div class="c-nav-cta">
      <a class="btn small" href="/cv.html" target="_blank">CV</a>
      <a class="btn small primary" href="#/monde">Mode aventure <span aria-hidden="true">▸</span></a>
    </div>
  </nav>

  <header class="c-hero">
    <div class="c-hero-text">
      <p class="eyebrow reveal"><i class="dot"></i>${esc(profile.status)}</p>
      <h1 class="reveal"><span>${esc(profile.first)}</span><span>${esc(profile.last)}<i>.</i></span></h1>
      <p class="c-role reveal">${esc(profile.title)}. Je conçois des applications web de bout en bout, du premier croquis à la mise en ligne.</p>
      <div class="c-cta reveal">
        <a class="btn primary" href="#contact">Me contacter</a>
        <a class="btn" href="/cv.html" target="_blank">Voir le CV ↗</a>
      </div>
    </div>
    <figure class="c-photo reveal">
      <img src="/profile.jpg" alt="Portrait de Sébastien Demange" width="400" height="400" />
      <figcaption>${esc(profile.location)}</figcaption>
    </figure>
  </header>

  <div class="c-marquee" aria-hidden="true"><div>${marquee}<i>✦</i></div></div>

  <section class="c-section c-about" id="a-propos">
    <h2 class="c-label reveal">À propos</h2>
    <div>
      <p class="c-big reveal">${esc(profile.about[0])}</p>
      <div class="c-cols reveal">${profile.about.slice(1).map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      <ul class="c-facts reveal">
        ${extras.hobbies.map((h) => `<li>${esc(h)}</li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="c-section" id="parcours">
    <h2 class="c-label reveal">Expérience</h2>
    <ol class="c-rows">
      ${experiences
        .map(
          (e) => `<li class="reveal">
          <span class="c-when">${esc(e.period)}</span>
          <div><h3>${esc(e.role)}</h3><p class="c-where">${[e.company, e.type, e.place].filter(Boolean).map(esc).join(' · ')}</p><p>${esc(e.text)}</p>
          ${e.tags ? `<ul class="chips">${e.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div></li>`,
        )
        .join('')}
    </ol>
    <details class="c-more reveal">
      <summary>Avant le développement, ${otherJobs.length} autres expériences</summary>
      <ol class="c-rows compact">
        ${otherJobs.map((e) => `<li><span class="c-when">${esc(e.period)}</span><div><h3>${esc(e.role)}</h3><p class="c-where">${esc(e.company)}</p>${e.text ? `<p>${esc(e.text)}</p>` : ''}</div></li>`).join('')}
      </ol>
    </details>
  </section>

  <section class="c-section" id="formation">
    <h2 class="c-label reveal">Formation</h2>
    <ol class="c-rows">
      ${education.map((e) => `<li class="reveal"><span class="c-when">${esc(e.period)}</span><div><h3>${esc(e.title)}</h3><p class="c-where">${esc(e.school)}</p>${e.note ? `<p>${esc(e.note)}</p>` : ''}</div></li>`).join('')}
    </ol>
  </section>

  <section class="c-section c-projects" id="projets">
    <h2 class="c-label reveal">Projets</h2>
    <div class="c-grid">
      ${projects
        .map(
          (p) => `<${p.offline ? 'div' : `a href="${p.url}" target="_blank" rel="noopener"`} class="c-card reveal">
          <div class="c-cover"><img data-cover="${p.id}" alt="" /></div>
          <div class="c-card-body"><h3>${esc(p.name)} <span>${p.offline ? 'hors ligne' : '↗'}</span></h3><p>${esc(p.text)}</p>
          <ul class="chips">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>
        </${p.offline ? 'div' : 'a'}>`,
        )
        .join('')}
    </div>
  </section>

  <section class="c-dark" id="competences">
    <div class="c-section">
      <h2 class="c-label reveal">Compétences</h2>
      <div class="c-skills">
        ${skillGroups.map((g) => `<div class="reveal" style="--c:${g.color}"><h3>${esc(g.name)}</h3><ul>${g.items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>`).join('')}
      </div>
      <div class="c-extras">
        <div class="reveal"><h3>Langues</h3><ul>${extras.languages.map((l) => `<li>${esc(l.name)} <span>${esc(l.level)}</span></li>`).join('')}</ul></div>
        <div class="reveal"><h3>Savoir-être</h3><ul>${extras.soft.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>
        <div class="reveal"><h3>Mobilité</h3><ul><li>${esc(extras.mobility)}</li><li>Disponible pour des déplacements</li></ul></div>
      </div>
    </div>
  </section>

  <section class="c-section c-contact" id="contact">
    <p class="eyebrow reveal">Contact</p>
    <h2 class="reveal">On en discute&nbsp;?</h2>
    <a class="c-mail reveal" href="mailto:${profile.email}">${esc(profile.email)}</a>
    <div class="c-cta reveal">
      <a class="btn" href="${profile.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>
      <a class="btn" href="${profile.github}" target="_blank" rel="noopener">GitHub ↗</a>
      <a class="btn" href="/cv.html" target="_blank">CV ↗</a>
      <a class="btn primary" href="#/monde">Essayer le mode aventure ▸</a>
    </div>
  </section>

  <footer class="c-footer"><span>Portfolio 2027 · ${esc(profile.name)}</span><span>Conçu et développé à Metz</span></footer>`;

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
  initMarquee(root.querySelector('.c-marquee'));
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

/* Bandeau des compétences. Défile tout seul, se saisit à la souris ou au doigt, puis reprend sa vitesse. */
function initMarquee(band) {
  const track = band.firstElementChild;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    base = reduced ? 0 : -period / 38;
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
    v = v * 0.6 + (dx / dt) * 0.4;
    lastX = e.clientX;
    lastT = now;
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    band.classList.remove('grabbing');
    if (performance.now() - lastT > 120) v = 0;
    v = Math.max(-4000, Math.min(4000, v));
  };
  band.addEventListener('pointerup', release);
  band.addEventListener('pointercancel', release);

  const frame = (now) => {
    const dt = Math.min(0.05, (now - prev) / 1000 || 0);
    prev = now;
    if (visible) {
      if (!dragging) {
        v += (base - v) * Math.min(1, dt * 1.8);
        x += v * dt;
      }
      x = ((x % period) - period) % period;
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
