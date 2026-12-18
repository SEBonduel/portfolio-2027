// Page « Comment ce site est fait ». Les chiffres d'audit sont relevés à la main, à la date indiquée.
import { profile } from './data.js';
import { t, lang, setLang } from './i18n.js';
import { themeButton } from './theme.js';

const repo = 'https://github.com/SEBonduel/portfolio-2027';

// Scores Lighthouse mesurés sur le site en ligne (null tant qu'aucune mesure n'a été faite).
const audit = {
  scores: [
    ['99', t('performance sur ordinateur', 'performance on desktop')],
    ['100', t('accessibilité', 'accessibility')],
    ['100', t('référencement', 'SEO')],
  ],
  note: t('Scores sur 100, mesurés avec Lighthouse le 18 décembre 2026 sur la version classique. Sur mobile simulé, la performance varie de 82 à 87 selon les mesures.', 'Scores out of 100, measured with Lighthouse on 18 December 2026 on the classic version. On simulated mobile, performance ranges from 82 to 87 depending on the run.'),
};

const choices = [
  [t('Pas de framework', 'No framework'), t('Le site est écrit en JavaScript natif, assemblé par Vite. Trois vues et un routeur de quelques lignes ne justifiaient pas d’embarquer React ou Vue.', 'The site is written in plain JavaScript and bundled with Vite. Three views and a router of a few lines did not justify shipping React or Vue.'), ['JavaScript', 'Vite']],
  [t('Un monde 3D chargé à la demande', 'A 3D world loaded on demand'), t('Le monde est construit avec Three.js, sans moteur de jeu. Collisions, caméra, quêtes et mini-jeux sont écrits à la main, et ce code n’est téléchargé qu’à l’entrée dans le mode aventure.', 'The world is built with Three.js, with no game engine. Collisions, camera, quests and mini-games are hand-written, and that code is only downloaded when entering adventure mode.'), ['Three.js', 'WebGL']],
  [t('Une seule source de contenu', 'A single source of content'), t('Projets, parcours et compétences vivent dans un seul fichier. La version classique, le monde 3D et le CV le lisent tous les trois, donc une modification se répercute partout.', 'Projects, career and skills live in a single file. The classic version, the 3D world and the CV all read it, so one edit shows up everywhere.'), ['data.js']],
  [t('Deux langues sans bibliothèque', 'Two languages without a library'), t('Chaque texte porte sa version française et anglaise côte à côte. Une fonction de quelques lignes choisit la bonne, et le choix du visiteur est mémorisé.', 'Each piece of text carries its French and English versions side by side. A function of a few lines picks the right one, and the visitor’s choice is remembered.'), ['FR', 'EN']],
  [t('Des sons sans fichier audio', 'Sounds without audio files'), t('Les effets sonores du jeu sont synthétisés en direct par le navigateur. Rien à télécharger, et un bouton pour couper le son.', 'The game’s sound effects are synthesised live by the browser. Nothing to download, and a button to mute.'), ['Web Audio']],
  [t('Aucun compte, aucun serveur', 'No account, no server'), t('La progression du jeu, le meilleur temps, la langue et le thème sont enregistrés dans le navigateur du visiteur. Le site reste entièrement statique.', 'Game progress, best time, language and theme are stored in the visitor’s browser. The site stays fully static.'), ['localStorage']],
  [t('Accessible au clavier', 'Keyboard accessible'), t('La version classique se parcourt au clavier avec un focus visible. Les animations s’effacent si le système le demande, et un mode sombre est disponible.', 'The classic version can be browsed by keyboard with a visible focus. Animations step back when the system asks for it, and a dark mode is available.'), [t('Clavier', 'Keyboard'), t('Animations réduites', 'Reduced motion'), t('Mode sombre', 'Dark mode')]],
  [t('Aucun traceur', 'No trackers'), t('Pas de cookie, pas de statistiques de visite, pas de script tiers. Les polices sont servies par le site lui-même.', 'No cookies, no visit analytics, no third-party scripts. Fonts are served by the site itself.'), [t('Vie privée', 'Privacy')]],
  [t('Un CV qui reste une page web', 'A CV that stays a web page'), t('Le CV est une page HTML au format A4, exportée en PDF dans les deux langues. Son QR code ramène au portfolio.', 'The CV is an A4 HTML page, exported to PDF in both languages. Its QR code leads back to the portfolio.'), ['HTML', 'PDF']],
  [t('Mise en ligne automatique', 'Automatic deployment'), t('Chaque envoi sur la branche principale du dépôt GitHub reconstruit et publie le site sur Netlify. Le formulaire de contact passe par Netlify Forms.', 'Every push to the main branch of the GitHub repository rebuilds and publishes the site on Netlify. The contact form goes through Netlify Forms.'), ['GitHub', 'Netlify']],
];

const facts = [
  ['1', t('bibliothèque à l’exécution, Three.js', 'runtime library, Three.js')],
  ['0', t('cookie et traceur', 'cookies and trackers')],
  ['2', t('langues, français et anglais', 'languages, French and English')],
  ['1', t('fichier pour tout le contenu', 'file for all the content')],
];

export function renderMaking(root) {
  root.innerHTML = `
  <nav class="c-nav">
    <a class="logo" href="#/" aria-label="${t('Retour à l’accueil', 'Back to home')}">SD<i>.</i></a>
    <div class="c-nav-cta">
      ${themeButton()}
      <button class="btn small c-lang" type="button" aria-label="${t('Passer le site en anglais', 'Switch the site to French')}">${lang === 'fr' ? 'EN' : 'FR'}</button>
      <a class="btn small primary" href="#/classique">${t('Retour au portfolio', 'Back to the portfolio')}</a>
    </div>
  </nav>

  <header class="m-hero">
    <a class="c-pill m-back" href="#/classique"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 11.5 12 4.5l8 7M6.5 10v9h11v-9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${t('Retour au portfolio', 'Back to the portfolio')}</a>
    <p class="eyebrow">${t('Coulisses', 'Behind the scenes')}</p>
    <h1>${t('Comment ce site est fait<i>.</i>', 'How this site is built<i>.</i>')}</h1>
    <p class="c-role">${t('Les choix techniques derrière ce portfolio, et les raisons de chacun.', 'The technical choices behind this portfolio, and the reasons for each.')}</p>
    <div class="c-cta">
      <a class="btn primary" href="${repo}" target="_blank" rel="noopener">${t('Voir le code sur GitHub ↗', 'View the code on GitHub ↗')}</a>
      <a class="btn" href="#/monde">${t('Essayer le mode aventure ▸', 'Try adventure mode ▸')}</a>
    </div>
  </header>

  <section class="c-section">
    <h2 class="c-label">${t('En chiffres', 'In numbers')}</h2>
    <div>
      <ul class="m-facts">${facts.map(([n, label]) => `<li><b>${n}</b><span>${label}</span></li>`).join('')}</ul>
      ${audit ? `<ul class="m-facts m-audit">${audit.scores.map(([n, label]) => `<li><b>${n}</b><span>${label}</span></li>`).join('')}</ul>
      <p class="m-note">${audit.note}</p>` : ''}
    </div>
  </section>

  <section class="c-section">
    <h2 class="c-label">${t('Choix techniques', 'Technical choices')}</h2>
    <ol class="c-rows m-rows">
      ${choices.map(([title, text, tags], i) => `<li><span class="c-when">${String(i + 1).padStart(2, '0')}</span><div><h3>${title}</h3><p>${text}</p><ul class="chips">${tags.map((x) => `<li>${x}</li>`).join('')}</ul></div></li>`).join('')}
    </ol>
  </section>

  <footer class="c-footer"><span>Portfolio 2027 · ${profile.name}</span><a class="c-pill" href="#/classique"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 11.5 12 4.5l8 7M6.5 10v9h11v-9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${t('Retour au portfolio', 'Back to the portfolio')}</a><span>${t('Conçu et développé à Metz', 'Designed and built in Metz')}</span></footer>`;

  root.querySelector('.c-lang').addEventListener('click', () => setLang(lang === 'fr' ? 'en' : 'fr'));
}
