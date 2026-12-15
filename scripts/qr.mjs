// Régénère le QR code du CV à partir de l'adresse du site (profile.site dans src/data.js).
import QR from 'qrcode';
import { writeFileSync } from 'node:fs';
import { profile } from '../src/data.js';

const svg = await QR.toString(profile.site, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#141829', light: '#0000' } });
writeFileSync('public/qr-site.svg', svg);
console.log('QR code généré pour', profile.site);
