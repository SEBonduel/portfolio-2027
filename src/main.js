import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './styles.css';
import { renderClassic } from './classic.js';
import { renderMaking } from './making.js';
import { initTheme } from './theme.js';
import { t, lang, setLang, applyStaticI18n } from './i18n.js';

applyStaticI18n();
if (lang === 'en') document.title = 'Sébastien Demange · Full-Stack Web Developer';
document.querySelector('#l-lang').addEventListener('click', () => setLang(lang === 'fr' ? 'en' : 'fr'));

const views = {
  landing: document.querySelector('#landing'),
  classic: document.querySelector('#classic'),
  world: document.querySelector('#world'),
  making: document.querySelector('#making'),
};
const wipe = document.querySelector('#wipe');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

renderClassic(views.classic);
renderMaking(views.making);
initTheme();

// La scène 3D de l'accueil (et Three.js avec elle) n'est téléchargée que si l'accueil s'affiche
const landing = {
  scene: null,
  loading: null,
  wanted: false,
  resume() {
    this.wanted = true;
    if (this.scene) return this.scene.resume();
    this.loading ??= import('./landing.js')
      .then((m) => {
        this.scene = m.createLanding();
        if (this.wanted) this.scene.resume();
      })
      .catch((err) => console.error(err));
  },
  pause() {
    this.wanted = false;
    this.scene?.pause();
  },
};

let game = null;
let gameLoading = null;
let current = null;

function modeFromHash() {
  if (location.hash.startsWith('#/monde')) return 'world';
  if (location.hash.startsWith('#/classique')) return 'classic';
  if (location.hash.startsWith('#/coulisses')) return 'making';
  return 'landing';
}

async function enterWorld() {
  const loader = document.querySelector('#w-loading');
  if (!game) {
    loader.hidden = false;
    gameLoading ??= import('./world/game.js').then((m) => m.createGame({ onExit: () => (location.hash = '#/classique') }));
    try {
      game = await gameLoading;
      window.__game = game;
    } catch (err) {
      console.error(err);
      loader.innerHTML = `<span>${t('Le monde 3D n’a pas pu démarrer sur cet appareil.', 'The 3D world could not start on this device.')}<br><a href="#/classique">${t('Voir la version classique →', 'See the classic version →')}</a></span>`;
      return;
    }
  }
  if (current !== 'world') return;
  game.resume();
  loader.hidden = true;
}

function show(mode) {
  if (mode === current) return;
  const swap = () => {
    for (const [k, el] of Object.entries(views)) el.hidden = k !== mode;
    const prev = current;
    current = mode;
    document.body.dataset.mode = mode;
    if (prev === 'world') game?.pause();
    if (mode === 'landing') landing.resume();
    else landing.pause();
    if (mode === 'world') enterWorld();
    scrollTo(0, 0);
  };
  if (current === null || reduced) return swap();
  wipe.classList.add('on');
  setTimeout(() => {
    swap();
    requestAnimationFrame(() => setTimeout(() => wipe.classList.remove('on'), 120));
  }, 480);
}

addEventListener('hashchange', () => {
  const h = location.hash;
  // les ancres internes (#projets…) ne changent pas de mode
  if (h && !h.startsWith('#/')) return;
  show(modeFromHash());
});
show(modeFromHash());
