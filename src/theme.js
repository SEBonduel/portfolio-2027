// Mode sombre des pages de lecture (version classique et coulisses). Clair par défaut, le choix est mémorisé.
import { t } from './i18n.js';

const root = document.documentElement;
const isDark = () => root.dataset.theme === 'dark';

const icon = `<svg class="sun" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/></g></svg><svg class="moon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1Z"/></svg>`;

/** Bouton à placer dans une barre de navigation. */
export const themeButton = () => `<button class="btn small c-theme" type="button">${icon}</button>`;

function sync() {
  for (const b of document.querySelectorAll('.c-theme')) {
    b.setAttribute('aria-pressed', String(isDark()));
    b.setAttribute('aria-label', t('Mode sombre', 'Dark mode'));
    b.title = isDark() ? t('Passer en mode clair', 'Switch to light mode') : t('Passer en mode sombre', 'Switch to dark mode');
  }
}

export function initTheme() {
  sync();
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.c-theme')) return;
    const apply = () => {
      if (isDark()) delete root.dataset.theme;
      else root.dataset.theme = 'dark';
      try { localStorage.setItem('theme', isDark() ? 'dark' : 'light'); } catch {}
      sync();
    };
    // Fondu entre les deux thèmes, sauf si le visiteur préfère moins d'animations
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('theme-fade');
      document.startViewTransition(apply).finished.catch(() => {}).finally(() => { if (!document.activeViewTransition) root.classList.remove('theme-fade'); });
    } else {
      // Navigateurs sans cette API : transition des couleurs le temps de la bascule
      root.classList.add('theme-ease');
      apply();
      setTimeout(() => root.classList.remove('theme-ease'), 450);
    }
  });
}
