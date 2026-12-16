import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './cv.css';
import { profile, experiences, otherJobs, education, projects, skillGroups, extras } from './data.js';
import { t, lang, setLang, applyStaticI18n } from './i18n.js';

applyStaticI18n();
if (lang === 'en') document.title = 'CV · Sébastien Demange · Full-Stack Web Developer';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const short = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
// Pictogrammes de la rubrique Contact
const stroke = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const solid = (d) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const icons = {
  mail: stroke('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7.5 8.5 6 8.5-6"/>'),
  web: stroke('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.5 3.9 5.5 3.9 9s-1.300 6.500-3.900 9c-2.600-2.500-3.900-5.500-3.900-9S9.400 5.500 12 3z"/>'),
  pin: stroke('<path d="M12 21s7-6.100 7-11.500a7 7 0 1 0-14 0C5 14.900 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'),
  linkedin: solid('M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.200 24 24 23.227 24 22.271V1.729C24 .774 23.200 0 22.222 0h.003z'),
  github: solid('M12 .297c-6.630 0-12 5.373-12 12 0 5.303 3.438 9.800 8.205 11.385.600.113.820-.258.820-.577 0-.285-.010-1.040-.015-2.040-3.338.724-4.042-1.610-4.042-1.610C4.422 18.070 3.633 17.700 3.633 17.700c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.070 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.760-1.605-2.665-.300-5.466-1.332-5.466-5.930 0-1.310.465-2.380 1.235-3.220-.135-.303-.540-1.523.105-3.176 0 0 1.005-.322 3.300 1.230.960-.267 1.980-.399 3-.405 1.020.006 2.040.138 3 .405 2.280-1.552 3.285-1.230 3.285-1.230.645 1.653.240 2.873.120 3.176.765.840 1.230 1.910 1.230 3.220 0 4.610-2.805 5.625-5.475 5.920.420.360.810 1.096.810 2.220 0 1.606-.015 2.896-.015 3.286 0 .315.210.690.825.570C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'),
};

const online = projects.filter((p) => !p.offline && !p.id.startsWith('portfolio')).concat(projects.filter((p) => p.offline)).slice(0, 4);

document.querySelector('#cv').innerHTML = `
  <aside class="cv-side">
    <div class="cv-photo"><img src="/profile.jpg" alt="${t('Portrait de Sébastien Demange', 'Portrait of Sébastien Demange')}" /></div>

    <section>
      <h2>Contact</h2>
      <ul class="cv-contact">
        <li>${icons.mail}<a href="mailto:${profile.email}">${esc(profile.email)}</a></li>
        <li>${icons.web}<a href="${profile.site}">${short(profile.site)}</a></li>
        <li>${icons.linkedin}<a href="${profile.linkedin}">linkedin.com/in/sébastien-demange</a></li>
        <li>${icons.github}<a href="${profile.github}">${short(profile.github)}</a></li>
        <li>${icons.pin}<span>${esc(profile.location)}</span></li>
      </ul>
    </section>

    <section>
      <h2>${t('Compétences', 'Skills')}</h2>
      ${skillGroups.map((g) => `<h3 style="--c:${g.color}">${esc(g.name)}</h3><ul class="cv-tags">${g.items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`).join('')}
    </section>

    <section>
      <h2>${t('Langues', 'Languages')}</h2>
      <ul class="cv-list">${extras.languages.map((l) => `<li>${esc(l.name)}<span>${esc(l.level)}</span></li>`).join('')}</ul>
    </section>

    <section>
      <h2>${t('Atouts', 'Strengths')}</h2>
      <p>${extras.soft.map(esc).join(' · ')}</p>
    </section>

    <section>
      <h2>${t('Centres d’intérêt', 'Interests')}</h2>
      <p>${extras.hobbies.map(esc).join(' · ')}</p>
      <p class="cv-small">${esc(extras.mobility)}</p>
    </section>
  </aside>

  <main class="cv-main">
    <header>
      <a class="cv-qr" href="${profile.site}"><img src="/qr-site.svg" alt="${t('QR code vers le portfolio en ligne', 'QR code to the online portfolio')}" /><span>${t('Mon portfolio', 'My portfolio')}</span></a>
      <p class="cv-eyebrow">${esc(profile.status)}</p>
      <h1>${esc(profile.first)}<br />${esc(profile.last)}<i>.</i></h1>
      <p class="cv-title">${esc(profile.title)}</p>
      <p class="cv-intro">${t('Développeur full-stack passionné, je conçois des applications web de bout en bout. Curieux et touche-à-tout, je démonte, je teste et je ne lâche un bug qu’une fois résolu.', 'A passionate full-stack developer, I build web applications end to end. Curious and hands-on, I take things apart, I test, and I only let go of a bug once it’s fixed.')}</p>
    </header>

    <section>
      <h2>${t('Expérience', 'Experience')}</h2>
      ${experiences
        .map(
          (e) => `<div class="cv-item"><div class="cv-when">${esc(e.period)}</div><div>
          <h3>${esc(e.role)} <span>${esc(e.company)}</span></h3>
          <p class="cv-meta">${[e.type, e.place].filter(Boolean).map(esc).join(' · ')}</p><p>${esc(e.text)}</p>
          ${e.tags ? `<p class="cv-stack">${e.tags.map(esc).join(' · ')}</p>` : ''}</div></div>`,
        )
        .join('')}
      ${otherJobs.map((e) => `<div class="cv-item minor"><div class="cv-when">${esc(e.period)}</div><div><h3>${esc(e.role)} <span>${esc(e.company)}</span></h3></div></div>`).join('')}
    </section>

    <section>
      <h2>${t('Formation', 'Education')}</h2>
      ${education.map((e) => `<div class="cv-item tight"><div class="cv-when">${esc(e.period)}</div><div><h3>${esc(e.title)} <span>${esc(e.school)}</span></h3>${e.note ? `<p>${esc(e.note)}</p>` : ''}</div></div>`).join('')}
    </section>

    <section>
      <h2>${t('Projets', 'Projects')}</h2>
      <div class="cv-projects">
        ${online.map((p) => `<div><h3>${esc(p.name)}</h3><p>${esc(p.short || p.text)}</p><p class="cv-stack">${p.stack.map(esc).join(' · ')}</p></div>`).join('')}
      </div>
    </section>
  </main>`;

// Le bouton télécharge le PDF déjà généré (public/cv-sebastien-demange*.pdf, à régénérer après toute modification du CV).
document.querySelector('#cv-print').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = lang === 'en' ? '/cv-sebastien-demange-en.pdf' : '/cv-sebastien-demange.pdf';
  a.download = '';
  a.click();
});
document.querySelector('#cv-lang').addEventListener('click', () => setLang(lang === 'fr' ? 'en' : 'fr'));
