// Tout le contenu du portfolio est ici : modifie ce fichier pour mettre à jour
// à la fois la version classique, le monde 3D et le CV.

import { t } from './i18n.js';

export const profile = {
  name: 'Sébastien Demange',
  first: 'Sébastien',
  last: 'Demange',
  title: t('Développeur Web Full-Stack', 'Full-Stack Web Developer'),
  location: 'Metz, Grand Est',
  email: 'sebastien050599@hotmail.fr',
  // Adresse du site en ligne. Si elle change, régénère aussi public/qr-site.svg (npm run qr).
  site: 'https://sebastiendemange.netlify.app/',
  linkedin: 'https://www.linkedin.com/in/s%C3%A9bastien-demange-5a4b03243/',
  github: 'https://github.com/SEBonduel',
  status: t('Basé à Metz', 'Based in Metz'),
  about: [
    t('Passionné de développement web, de musique et de production vidéo, j’ai commencé à coder en 2021 pendant mon BTS. Depuis, je transforme cette passion en métier.', 'Passionate about web development, music and video production, I started coding in 2021 during my BTS diploma. Since then, I’ve been turning that passion into a career.'),
    t('Touche-à-tout et curieux façon MacGyver, je démonte, je teste et je ne lâche un bug qu’une fois résolu.', 'A curious jack of all trades, MacGyver style, I take things apart, I test, and I only let go of a bug once it’s fixed.'),
    t('Guitariste depuis des années. Comme en développement, tout est histoire de rythme, de structure et de petites variations qui font la différence entre un morceau qui sonne juste et un code qui tourne rond.', 'A guitarist for years. As in development, it’s all about rhythm, structure and the small variations that make the difference between a tune that sounds right and code that runs smoothly.'),
  ],
};

// span = [début, fin] en années décimales pour la frise (fin null = aujourd’hui). Les périodes données à l’année près sont tracées d’année pleine à année pleine.
export const experiences = [
  {
    period: t('Sept. 2025 → Aujourd’hui', 'Sept. 2025 → Present'),
    role: t('Développeur Web Full-Stack', 'Full-Stack Web Developer'),
    company: 'All in Box',
    span: [2025.67, null],
    tag: 'All in Box',
    type: '',
    place: t('Woippy (57) · Hybride', 'Woippy (57) · Hybrid'),
    text: t('Développement de la plateforme All in Box, un CRM marketing tout-en-un qui aide les commerces de proximité à communiquer avec leurs clients et à les fidéliser.', 'Building the All in Box platform, an all-in-one marketing CRM that helps local shops talk to their customers and keep them coming back.'),
  },
  {
    period: t('Mai 2025 → Sept. 2025', 'May 2025 → Sept. 2025'),
    role: t('Développeur Web Full-Stack', 'Full-Stack Web Developer'),
    company: 'PMB Software',
    span: [2025.33, 2025.67],
    tag: 'PMB',
    type: t('CDI', 'Permanent contract'),
    place: 'Maxéville (54)',
    text: t('Développement et maintenance d’applications web au sein de l’équipe technique.', 'Development and maintenance of web applications within the technical team.'),
  },
  {
    period: t('Avr. 2023 → Août 2023', 'Apr. 2023 → Aug. 2023'),
    role: t('Stagiaire en développement web', 'Web Development Intern'),
    company: 'ENSGSI · Laboratoire ERPI',
    span: [2023.25, 2023.67],
    tag: 'ERPI',
    type: t('Stage', 'Internship'),
    place: 'Nancy (54)',
    text: t('Conception et développement de ConsensUs, une application d’aide à la décision multi-acteurs qui soutient la recherche de consensus dans les projets d’innovation. Utilisée aujourd’hui à des fins d’enseignement.', 'Design and development of ConsensUs, a multi-stakeholder decision support app that helps innovation projects reach consensus. Now used for teaching.'),
    tags: ['React', 'Firebase', 'UX', t('Méthodes agiles', 'Agile methods')],
  },
];

export const otherJobs = [
  { period: '2024 → 2025', role: t('Responsable Lasermaxx', 'Lasermaxx Manager'), company: 'Cosmic Park 54', span: [2024, 2025], tag: 'Cosmic Park', text: t('Réparation et maintenance du matériel de laser game.', 'Repair and maintenance of laser tag equipment.') },
  { period: '2021 → 2024', role: t('Équipier polyvalent', 'Crew Member'), company: 'Burger King · KFC', span: [2021, 2024], tag: 'Burger King · KFC', text: t('Travail en équipe, rythme soutenu, relation client.', 'Teamwork, fast pace, customer service.') },
  { period: t('Étés 2019 · 2020', 'Summers 2019 · 2020'), role: t('Hôte de caisse, chargé des stocks', 'Cashier, stock handler'), company: 'E.Leclerc', span: [2019.5, 2019.67], span2: [2020.5, 2020.67], tag: 'Leclerc', text: '' },
];

export const education = [
  { period: '2025 → 2027', title: t('Expert en systèmes d’information', 'Information Systems Expert'), school: 'Mewo, Metz', span: [2025.67, 2027.5], tag: 'Mewo', note: '' },
  { period: '2022 → 2023', title: t('Licence pro CIASIE', 'Vocational bachelor’s, CIASIE'), school: 'IUT Nancy-Charlemagne', span: [2022.67, 2023.5], tag: t('Licence pro', 'Bachelor’s'), note: t('Conception-Intégration d’Applications et Services Web pour l’Entreprise · Mention Assez Bien', 'Design and integration of web applications and services for business · With honours') },
  { period: '2020 → 2022', title: 'BTS SNIR', school: 'Lycée Charles de Foucauld, Nancy', span: [2020.67, 2022.5], tag: 'BTS SNIR', note: t('Systèmes numériques, option informatique et réseaux', 'Two-year technical degree in digital systems, IT and networks option') },
  { period: '2019 → 2020', title: t('Licence 1 Mathématiques-Informatique', 'First year of a BSc in Maths and Computer Science'), school: 'Université de Lorraine, Nancy', span: [2019.67, 2020.5], tag: 'L1', note: '' },
  { period: '2019', title: t('Baccalauréat scientifique', 'Science baccalaureate'), school: 'Lycée Jean Lurçat, Bruyères', span: [2019.42, 2019.5], tag: 'Bac', note: '' },
];

// offline: true → le site ne répondait plus le 15/12/2026 ; retire la ligne quand il est de retour.
export const projects = [
  { id: 'proov', image: '/projects/proov.jpg', colors: ['#111827', '#34d399'], name: 'Proov', year: '2026', text: t('Plateforme de recrutement par la preuve du code, réalisée pour le MEWO Dev Challenge 2026. Elle analyse les dépôts GitHub des candidats et les classe pour chaque offre avec un score explicable.', 'A proof-by-code recruitment platform, built for the MEWO Dev Challenge 2026. It analyses candidates’ GitHub repositories and ranks them for each job with an explainable score.'), short: t('Recrutement par la preuve du code, réalisé pour le MEWO Dev Challenge 2026.', 'Proof-by-code recruitment, built for the MEWO Dev Challenge 2026.'), stack: ['Next.js', 'TypeScript', 'PostgreSQL'], url: 'https://proov-lac.vercel.app' },
  { id: 'carbulive', image: '/projects/carbulive.jpg', colors: ['#0f766e', '#facc15'], name: 'CarbuLive', year: '2026', text: t('Prix des carburants et bornes de recharge en temps réel sur une carte, à partir des données officielles.', 'Real-time fuel prices and charging stations on a map, based on official data.'), stack: ['JavaScript', 'Leaflet', 'Open data'], url: 'https://carbulive.netlify.app/' },
  { id: 'gr0ut-site', image: '/projects/gr0ut-site.jpg', colors: ['#7f1d1d', '#f97316'], name: 'GR0UT', year: '2026', text: t('Site vitrine de la communauté francophone GR0UT sur World of Tanks, avec les statistiques des clans en direct.', 'Showcase site for GR0UT, a French-speaking World of Tanks community, with live clan statistics.'), short: t('Site vitrine d’une communauté World of Tanks, avec statistiques en direct.', 'Showcase site for a World of Tanks community, with live statistics.'), stack: ['HTML', 'CSS', 'JavaScript', 'Cloudflare'], url: 'https://gr0ut.pages.dev' },
  { id: 'discord-bots', colors: ['#5865f2', '#8b5cf6'], name: 'Bots Discord', year: '2026', text: t('Une série de bots utilisés par plus de 500 membres d’une communauté de joueurs. Alertes de batailles, statistiques de clan et sondages de disponibilité.', 'A set of bots used by more than 500 members of a gaming community. Battle alerts, clan statistics and availability polls.'), short: t('Alertes, statistiques de clan et sondages, utilisés par plus de 500 joueurs.', 'Alerts, clan statistics and polls, used by more than 500 players.'), stack: ['Python', 'JavaScript', 'Cloudflare Workers'], url: 'https://github.com/SEBonduel?tab=repositories&q=gr0ut', linkLabel: t('Voir le code', 'View the code') },
  { id: 'see-weather', image: '/projects/see-weather.jpg', colors: ['#3b82f6', '#22d3ee'], name: 'See Weather', year: '2025', text: t('Application météo en temps réel.', 'Real-time weather app.'), stack: ['React', 'TailwindCSS'], url: 'https://see-wea-ther.netlify.app/' },
  { id: 'amap', colors: ['#3f9b5b', '#c6e377'], name: 'Amap Collaborative', year: '2025', text: t('Application web pour gérer des AMAP en ligne.', 'Web app for managing AMAPs (local farm box schemes) online.'), stack: ['React', 'PHP'], url: 'https://amap-co.fr/', offline: true },
  { id: 'consensus', image: '/projects/consensus.jpg', colors: ['#7c5cff', '#ff8fb1'], name: 'ConsensUs', year: '2023', text: t('Aide à la décision multi-acteurs, développée au laboratoire ERPI.', 'Multi-stakeholder decision support tool, developed at the ERPI lab.'), stack: ['React', 'Firebase'], url: 'https://consens-us.netlify.app/' },
  { id: 'spotelec', colors: ['#f59e0b', '#ef4444'], name: 'Spot’Elec', year: '2023', text: t('Site vitrine pour un électricien.', 'Showcase site for an electrician.'), stack: ['HTML', 'CSS', 'JavaScript'], url: 'https://www.spotelec.fr/', offline: true },
  { id: 'password', image: '/projects/password.jpg', colors: ['#0ea5a4', '#a3e635'], name: 'Password Generator', year: '2024', text: t('Générateur de mots de passe aléatoires.', 'Random password generator.'), stack: ['React'], url: 'https://generateur-mot-de-passe.netlify.app/' },
  { id: 'portfolio-2025', image: '/projects/portfolio-2025.jpg', colors: ['#1e3a8a', '#38bdf8'], name: 'Portfolio 2025', year: '2025', text: t('Mon précédent portfolio.', 'My previous portfolio.'), stack: ['React', 'TailwindCSS'], url: 'https://sebastiendemange2k25.netlify.app/' },
  { id: 'portfolio-2024', image: '/projects/portfolio-2024.jpg', colors: ['#be185d', '#fb923c'], name: 'Portfolio 2024', year: '2024', text: t('Deuxième portfolio, avec animations dynamiques.', 'Second portfolio, with dynamic animations.'), stack: ['HTML', 'CSS', 'JavaScript'], url: 'https://sebastiendemange2k24.netlify.app/' },
  { id: 'portfolio-2022', image: '/projects/portfolio-2022.jpg', colors: ['#475569', '#cbd5e1'], name: 'Portfolio 2022', year: '2022', text: t('Mon tout premier portfolio.', 'My very first portfolio.'), stack: ['HTML', 'CSS', 'JavaScript'], url: 'https://sebastiendemange2k22.netlify.app/' },
];

export const skillGroups = [
  { id: 'front', name: 'Front-end', color: '#ff7a59', items: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'ReactJS', 'Next.js', 'VueJS', 'TailwindCSS', 'Bootstrap', 'SASS', 'Leaflet', 'Three.js'] },
  { id: 'back', name: 'Back-end', color: '#4fd1c5', items: ['PHP', 'Laravel', 'Python', 'MySQL', 'PostgreSQL', 'SQL Server', 'MongoDB', 'Elasticsearch', 'Data warehouse', 'Data mining / Big data', 'Java', 'C#', 'Entity Framework'] },
  { id: 'mobile', name: 'Mobile', color: '#c084fc', items: ['Flutter', 'WebView'] },
  { id: 'tools', name: t('Outils & méthodes', 'Tools & methods'), color: '#ffd23f', items: ['Docker', 'CI/CD', 'Cloudflare Workers', 'GitHub / GitLab', 'VS Code / PhpStorm', 'Figma', 'WordPress', 'Odoo', 'Scrum', 'ITIL', t('Sécurité web', 'Web security')] },
];

export const extras = {
  languages: [
    { name: t('Français', 'French'), level: t('Natif', 'Native') },
    { name: t('Anglais', 'English'), level: 'B1' },
    { name: t('Allemand', 'German'), level: 'A2' },
  ],
  soft: [t('Autonomie', 'Independence'), t('Rigueur', 'Rigour'), t('Travail en équipe', 'Teamwork'), 'Communication', t('Adaptabilité', 'Adaptability')],
  hobbies: [t('Guitare', 'Guitar'), t('Photographie', 'Photography'), t('Course à pied', 'Running'), t('Production vidéo', 'Video production'), t('Impression et dessin 3D', '3D printing and design')],
  mobility: t('Permis B · Véhicule personnel', 'Driving licence · Own vehicle'),
};

// Étapes du « sentier du parcours » dans le monde 3D
export const milestones = [
  { year: '2019', title: t('Baccalauréat scientifique', 'Science baccalaureate'), text: 'Lycée Jean Lurçat, Bruyères (88).' },
  { year: '2019-20', title: t('L1 Mathématiques-Informatique', 'Year 1, Maths and Computer Science'), text: 'Université de Lorraine, Nancy.' },
  { year: '2020-22', title: 'BTS SNIR', text: t('Lycée Charles de Foucauld, Nancy. Premières lignes de code en 2021.', 'Lycée Charles de Foucauld, Nancy. First lines of code in 2021.') },
  { year: '2022-23', title: t('Licence pro CIASIE', 'Vocational bachelor’s, CIASIE'), text: t('IUT Nancy-Charlemagne · Mention Assez Bien.', 'IUT Nancy-Charlemagne · With honours.') },
  { year: '2023', title: t('Stage à l’ENSGSI', 'Internship at ENSGSI'), text: t('Laboratoire ERPI, création de ConsensUs, application d’aide à la décision.', 'ERPI lab, creation of ConsensUs, a decision support app.') },
  { year: '2025', title: 'PMB Software', text: t('Développeur Web Full-Stack en CDI, Maxéville.', 'Full-Stack Web Developer on a permanent contract, Maxéville.') },
  { year: '2025-27', title: 'All in Box + Mewo', text: t('Développeur full-stack chez All in Box et titre Expert en systèmes d’information à Mewo.', 'Full-stack developer at All in Box and Information Systems Expert qualification at Mewo.') },
];

export const bugNames = [
  'undefined is not a function',
  t('Ça marche sur ma machine', 'Works on my machine'),
  t('Conflit de merge', 'Merge conflict'),
  t('Boucle infinie', 'Infinite loop'),
  t('Le div qui refuse de se centrer', 'The div that refuses to centre'),
  t('Point-virgule manquant', 'Missing semicolon'),
];
