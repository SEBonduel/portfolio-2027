// Langue du site. Français par défaut, anglais via le bouton FR/EN ou ?lang=en dans l'adresse.
const fromUrl = new URLSearchParams(location.search).get('lang');
let stored = null;
try { stored = localStorage.getItem('lang'); } catch {}
export const lang = [fromUrl, stored].find((l) => l === 'fr' || l === 'en') || 'fr';
if (fromUrl === lang) { try { localStorage.setItem('lang', lang); } catch {} }

/** Renvoie le texte français ou anglais selon la langue active. */
export const t = (fr, en) => (lang === 'en' && en !== undefined ? en : fr);

export function setLang(next) {
  try { localStorage.setItem('lang', next); } catch {}
  const url = new URL(location.href);
  url.searchParams.delete('lang');
  // Sans ?lang dans l'adresse, un simple rechargement suffit ; sinon on recharge sans le paramètre.
  if (url.href === location.href) location.reload();
  else location.replace(url);
}

/** Traduit le HTML statique : data-en (contenu), data-en-aria (aria-label), data-en-title (title). */
export function applyStaticI18n(root = document) {
  document.documentElement.lang = lang;
  if (lang !== 'en') return;
  for (const el of root.querySelectorAll('[data-en]')) el.innerHTML = el.dataset.en;
  for (const el of root.querySelectorAll('[data-en-aria]')) el.setAttribute('aria-label', el.dataset.enAria);
  for (const el of root.querySelectorAll('[data-en-title]')) el.title = el.dataset.enTitle;
}
