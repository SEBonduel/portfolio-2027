// Tout le contenu du portfolio est ici : modifie ce fichier pour mettre à jour
// à la fois la version classique, le monde 3D et le CV.

export const profile = {
  name: 'Sébastien Demange',
  first: 'Sébastien',
  last: 'Demange',
  title: 'Développeur Web Full-Stack',
  location: 'Metz, Grand Est',
  email: 'sebastien050599@hotmail.fr',
  // Adresse du site en ligne. Si elle change, régénère aussi public/qr-site.svg (npm run qr).
  site: 'https://sebastiendemange.netlify.app/',
  linkedin: 'https://www.linkedin.com/in/s%C3%A9bastien-demange-5a4b03243/',
  github: 'https://github.com/SEBonduel',
  status: 'Basé à Metz',
  about: [
    'Passionné de développement web, de musique et de production vidéo, j’ai commencé à coder en 2021 pendant mon BTS. Depuis, je transforme cette passion en métier.',
    'Touche-à-tout et curieux façon MacGyver, je démonte, je teste et je ne lâche un bug qu’une fois résolu.',
    'Guitariste depuis des années. Comme en développement, tout est histoire de rythme, de structure et de petites variations qui font la différence entre un morceau qui sonne juste et un code qui tourne rond.',
  ],
};

export const experiences = [
  {
    period: 'Sept. 2025 → Aujourd’hui',
    role: 'Développeur Web Full-Stack',
    company: 'All in Box',
    type: '',
    place: 'Woippy (57) · Hybride',
    text: 'Développement de la plateforme All in Box, un CRM marketing tout-en-un qui aide les commerces de proximité à communiquer avec leurs clients et à les fidéliser.',
  },
  {
    period: 'Mai 2025 → Sept. 2025',
    role: 'Développeur Web Full-Stack',
    company: 'PMB Software',
    type: 'CDI',
    place: 'Maxéville (54)',
    text: 'Développement et maintenance d’applications web au sein de l’équipe technique.',
  },
  {
    period: 'Avr. 2023 → Août 2023',
    role: 'Stagiaire en développement web',
    company: 'ENSGSI · Laboratoire ERPI',
    type: 'Stage',
    place: 'Nancy (54)',
    text: 'Conception et développement de ConsensUs, une application d’aide à la décision multi-acteurs qui soutient la recherche de consensus dans les projets d’innovation. Utilisée aujourd’hui à des fins d’enseignement.',
    tags: ['React', 'Firebase', 'UX', 'Méthodes agiles'],
  },
];

export const otherJobs = [
  { period: '2024 → 2025', role: 'Responsable Lasermaxx', company: 'Cosmic Park 54', text: 'Réparation et maintenance du matériel de laser game.' },
  { period: '2021 → 2024', role: 'Équipier polyvalent', company: 'Burger King · KFC', text: 'Travail en équipe, rythme soutenu, relation client.' },
  { period: 'Étés 2019 · 2020', role: 'Hôte de caisse, chargé des stocks', company: 'E.Leclerc', text: '' },
];

export const education = [
  { period: '2025 → 2027', title: 'Expert en systèmes d’information', school: 'Mewo, Metz', note: '' },
  { period: '2022 → 2023', title: 'Licence pro CIASIE', school: 'IUT Nancy-Charlemagne', note: 'Conception-Intégration d’Applications et Services Web pour l’Entreprise · Mention Assez Bien' },
  { period: '2020 → 2022', title: 'BTS SNIR', school: 'Lycée Charles de Foucauld, Nancy', note: 'Systèmes numériques, option informatique et réseaux' },
  { period: '2019 → 2020', title: 'Licence 1 Mathématiques-Informatique', school: 'Université de Lorraine, Nancy', note: '' },
  { period: '2019', title: 'Baccalauréat scientifique', school: 'Lycée Jean Lurçat, Bruyères', note: '' },
];

// offline: true → le site ne répondait plus le 15/12/2026 ; retire la ligne quand il est de retour.
export const projects = [
  { id: 'proov', colors: ['#111827', '#34d399'], name: 'Proov', year: '2026', text: 'Plateforme de recrutement par la preuve du code, réalisée pour le MEWO Dev Challenge 2026. Elle analyse les dépôts GitHub des candidats et les classe pour chaque offre avec un score explicable.', short: 'Recrutement par la preuve du code, réalisé pour le MEWO Dev Challenge 2026.', stack: ['Next.js', 'TypeScript', 'PostgreSQL'], url: 'https://proov-lac.vercel.app' },
  { id: 'carbulive', colors: ['#0f766e', '#facc15'], name: 'CarbuLive', year: '2026', text: 'Prix des carburants et bornes de recharge en temps réel sur une carte, à partir des données officielles.', stack: ['JavaScript', 'Leaflet', 'Open data'], url: 'https://carbulive.netlify.app/' },
  { id: 'gr0ut-site', colors: ['#7f1d1d', '#f97316'], name: 'GR0UT', year: '2026', text: 'Site vitrine de la communauté francophone GR0UT sur World of Tanks, avec les statistiques des clans en direct.', short: 'Site vitrine d’une communauté World of Tanks, avec statistiques en direct.', stack: ['HTML', 'CSS', 'JavaScript', 'Cloudflare'], url: 'https://gr0ut.pages.dev' },
  { id: 'discord-bots', colors: ['#5865f2', '#8b5cf6'], name: 'Bots Discord', year: '2026', text: 'Une série de bots pour une communauté de joueurs. Alertes de batailles, statistiques de clan et sondages de disponibilité.', short: 'Alertes, statistiques de clan et sondages pour une communauté de joueurs.', stack: ['Python', 'JavaScript', 'Cloudflare Workers'], url: 'https://github.com/SEBonduel?tab=repositories&q=gr0ut', linkLabel: 'Voir le code' },
  { id: 'see-weather', colors: ['#3b82f6', '#22d3ee'], name: 'See Weather', year: '2025', text: 'Application météo en temps réel.', stack: ['React', 'TailwindCSS'], url: 'https://see-wea-ther.netlify.app/' },
  { id: 'amap', colors: ['#3f9b5b', '#c6e377'], name: 'Amap Collaborative', year: '2025', text: 'Application web pour gérer des AMAP en ligne.', stack: ['React', 'PHP'], url: 'https://amap-co.fr/', offline: true },
  { id: 'consensus', colors: ['#7c5cff', '#ff8fb1'], name: 'ConsensUs', year: '2023', text: 'Aide à la décision multi-acteurs, développée au laboratoire ERPI.', stack: ['React', 'Firebase'], url: 'https://consens-us.netlify.app/' },
  { id: 'spotelec', colors: ['#f59e0b', '#ef4444'], name: 'Spot’Elec', year: '2023', text: 'Site vitrine pour un électricien.', stack: ['HTML', 'CSS', 'JavaScript'], url: 'https://www.spotelec.fr/', offline: true },
  { id: 'password', colors: ['#0ea5a4', '#a3e635'], name: 'Password Generator', year: '2024', text: 'Générateur de mots de passe aléatoires.', stack: ['React'], url: 'https://generateur-mot-de-passe.netlify.app/' },
  { id: 'portfolio-2025', colors: ['#1e3a8a', '#38bdf8'], name: 'Portfolio 2025', year: '2025', text: 'Mon précédent portfolio.', stack: ['React', 'TailwindCSS'], url: 'https://sebastiendemange2k25.netlify.app/' },
  { id: 'portfolio-2024', colors: ['#be185d', '#fb923c'], name: 'Portfolio 2024', year: '2024', text: 'Deuxième portfolio, avec animations dynamiques.', stack: ['HTML', 'CSS', 'JavaScript'], url: 'https://sebastiendemange2k24.netlify.app/' },
  { id: 'portfolio-2022', colors: ['#475569', '#cbd5e1'], name: 'Portfolio 2022', year: '2022', text: 'Mon tout premier portfolio.', stack: ['HTML', 'CSS', 'JavaScript'], url: 'https://sebastiendemange2k22.netlify.app/' },
];

export const skillGroups = [
  { id: 'front', name: 'Front-end', color: '#ff7a59', items: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'ReactJS', 'Next.js', 'VueJS', 'TailwindCSS', 'Bootstrap', 'SASS', 'Leaflet', 'Three.js'] },
  { id: 'back', name: 'Back-end', color: '#4fd1c5', items: ['PHP', 'Laravel', 'Python', 'MySQL', 'PostgreSQL', 'MongoDB', 'Java', 'C#'] },
  { id: 'mobile', name: 'Mobile', color: '#c084fc', items: ['Flutter', 'WebView'] },
  { id: 'tools', name: 'Outils & méthodes', color: '#ffd23f', items: ['Docker', 'Cloudflare Workers', 'Git', 'GitHub', 'GitLab', 'VS Code', 'Figma', 'WordPress', 'Scrum'] },
];

export const extras = {
  languages: [
    { name: 'Français', level: 'Natif' },
    { name: 'Anglais', level: 'B1' },
    { name: 'Allemand', level: 'A2' },
  ],
  soft: ['Autonomie', 'Rigueur', 'Travail en équipe', 'Communication', 'Adaptabilité'],
  hobbies: ['Guitare', 'Course à pied', 'Production vidéo'],
  mobility: 'Permis B · Véhicule personnel',
};

// Étapes du « sentier du parcours » dans le monde 3D
export const milestones = [
  { year: '2019', title: 'Baccalauréat scientifique', text: 'Lycée Jean Lurçat, Bruyères (88).' },
  { year: '2019-20', title: 'L1 Mathématiques-Informatique', text: 'Université de Lorraine, Nancy.' },
  { year: '2020-22', title: 'BTS SNIR', text: 'Lycée Charles de Foucauld, Nancy. Premières lignes de code en 2021.' },
  { year: '2022-23', title: 'Licence pro CIASIE', text: 'IUT Nancy-Charlemagne · Mention Assez Bien.' },
  { year: '2023', title: 'Stage à l’ENSGSI', text: 'Laboratoire ERPI, création de ConsensUs, application d’aide à la décision.' },
  { year: '2025', title: 'PMB Software', text: 'Développeur Web Full-Stack en CDI, Maxéville.' },
  { year: '2025-27', title: 'All in Box + Mewo', text: 'Développeur full-stack chez All in Box et titre Expert en systèmes d’information à Mewo.' },
];

export const bugNames = [
  'undefined is not a function',
  'Ça marche sur ma machine',
  'Conflit de merge',
  'Boucle infinie',
  'Le div qui refuse de se centrer',
  'Point-virgule manquant',
];
