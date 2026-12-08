import type { FrenchStrings } from './ui';

export const fr = {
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
    daysLeft: {
      one: '{n} jour restant',
      other: '{n} jours restants',
    },
    lastDay: 'Dernier jour pour soumettre les résumés',
  },
  updated: { label: 'Dernière mise à jour : {date}' },
  onThisPage: 'Sur cette page',
} satisfies FrenchStrings;
