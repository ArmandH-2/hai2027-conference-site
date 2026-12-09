import type { FrenchStrings } from './ui';

export const fr = {
  skip: { toContent: 'Aller au contenu' },
  brand: {
    title: 'L’humanité à l’ère de l’intelligence artificielle',
    subtitle: 'mutations du savoir et défis de la responsabilité',
    sealAlt: 'Université Islamique du Liban',
  },
  lang: { groupLabel: 'Langues', ar: 'العربية', en: 'English', fr: 'Français' },
  footer: {
    aboutTitle: 'Colloque « {title} »',
    aboutPlace: 'Campus de l’Université Islamique du Liban, branche de Wardaniyeh, {dates}',
    contact: 'Contact',
    copyright: '© 2026 Université Islamique du Liban',
  },
  pages: { 'call-for-papers': 'Appel à communications' },
  submit: { action: 'Soumettre via Microsoft CMT' },
  print: { submitAt: 'Soumettre sur :', website: 'Site web :' },
  status: {
    open: 'Date limite de soumission des résumés : {date}.',
    'awaiting-decision': 'Notification de la décision sur les résumés : {decision}.',
    'full-paper': 'Date limite de soumission des articles complets : {date}.',
    program: 'Tenue du colloque : {date}.',
    past: 'Tenue du colloque : {date}.',
  },
  panel: {
    open: 'Date limite de soumission des résumés',
    'awaiting-decision': 'Notification de la décision sur les résumés',
    'full-paper': 'Date limite de soumission des articles complets',
    program: 'Programme final et consignes de présentation',
    past: 'Tenue du colloque',
  },
  dates: {
    columns: { date: 'Date', event: 'Événement' },
    next: 'prochaine étape',
  },
  updated: { label: 'Dernière mise à jour : {date}' },
  onThisPage: 'Sur cette page',
} satisfies FrenchStrings;
