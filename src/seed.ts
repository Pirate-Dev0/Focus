import type { State, Habit } from './types';
import { uid } from './utils';

// Données de départ importées depuis le Notion « QG — Lock In » (9 nov. 2026)
export function seed(): State {
  const habit = (
    name: string,
    opts: Partial<Habit> = {},
    days = [0, 1, 2, 3, 4, 5, 6]
  ): Habit => ({
    id: uid(),
    name,
    days,
    done: [],
    values: {},
    freezes: [],
    archived: false,
    ...opts
  });

  const revna = uid(), waketap = uid(), vinted = uid(), tiktok = uid(), general = uid();
  const now = Date.now();

  return {
    version: 1,
    updatedAt: 0, // 0 = jamais modifié : le cloud gagne toujours au premier login
    settings: {
      name: 'Ethan',
      home: { order: ['tasks', 'habits', 'upcoming', 'overview'], hidden: [] },
      goal: { title: '10 000 € de MRR', target: 10000, deadline: '2027-12-31', start: 0 },
      theme: 'system',
      notifyHabitsHour: 21,
      notifyDeadlinesHour: 9,
      vapidPublicKey: ''
    },
    projects: [
      { id: waketap, name: 'WakeTap', kind: 'App mobile', status: 'lance', priority: 'p0', deadline: '2026-11-30', mrr: 0, countsInMrr: true, gauge: { mode: 'mrr', label: 'MRR', current: 0, target: 10000 }, archived: false, createdAt: now },
      { id: tiktok, name: 'TikTok / Shorts', kind: 'Revenu passif', status: 'lance', priority: 'p1', mrr: 0, countsInMrr: true, gauge: { mode: 'mrr', label: 'MRR', current: 0, target: null }, archived: false, createdAt: now },
      { id: revna, name: 'Revna', kind: 'SaaS', status: 'construction', priority: 'p2', link: 'https://revna.fr', mrr: 0, countsInMrr: true, gauge: { mode: 'mrr', label: 'MRR', current: 0, target: 10000 }, archived: false, createdAt: now },
      { id: vinted, name: 'Vinted', kind: 'Revente', status: 'idee', priority: 'p2', mrr: 0, countsInMrr: false, gauge: { mode: 'custom', label: 'Bénéfice / mois (€)', current: 200, target: 5000 }, archived: false, createdAt: now },
      { id: general, name: 'Général', kind: 'Perso', status: 'lance', priority: 'none', mrr: 0, countsInMrr: false, gauge: { mode: 'custom', label: 'Progression', current: 0, target: null }, archived: false, createdAt: now }
    ],
    tasks: [
      { id: uid(), projectId: general, title: 'Renseigner le MRR actuel de chaque projet', notes: 'Pour que la progression vers 10k soit juste dès le départ.', status: 'todo', priority: 'p0', due: '2026-11-09', checklist: [], createdAt: now, order: 0 },
      { id: uid(), projectId: general, title: 'Première revue hebdo (dimanche)', notes: '', status: 'todo', priority: 'p1', due: '2026-11-15', checklist: [], createdAt: now, order: 1 },
      { id: uid(), projectId: revna, title: 'Page setting', notes: "Reprise de l'ancienne base Revio — Suivi tâches journalières.", status: 'todo', priority: 'p2', checklist: [], createdAt: now, order: 0 }
    ],
    habits: [
      habit('Salle', { emoji: '🏋️', timeOfDay: 'morning' }, [1, 2, 3, 4, 5]),
      habit('Manger assez (prise de masse)', { emoji: '🥗', timeOfDay: 'any' }),
      habit('Boire 2 L d’eau', { emoji: '💧', kind: 'numeric', targetValue: 2, unit: 'L', step: 0.5, reminderTime: '12:00' }),
      habit('Deep work 2 h', { emoji: '💻', kind: 'numeric', targetValue: 2, unit: 'h', step: 1, timeOfDay: 'morning' }),
      habit('Lire 20 min', { emoji: '📚', kind: 'numeric', targetValue: 20, unit: 'min', step: 10, timeOfDay: 'evening', reminderTime: '21:30' }),
      habit('Au lit avant minuit', { emoji: '💤', timeOfDay: 'evening', reminderTime: '23:30' })
    ],
    expenses: [],
    vinted: [],
    mrrHistory: [],
    pushSubs: [],
    dev: {
      devModeActive: true,
      bridgePort: 3001,
      // Services suivis : compteurs à zéro, tu renseignes tes vrais chiffres dans la page Dev
      services: [
        { id: uid(), name: 'Claude (Anthropic)', category: 'llm', icon: 'brain', color: '#d97706', plan: '', used: 0, unit: 'tokens', updatedAt: now },
        { id: uid(), name: 'Google Antigravity', category: 'code', icon: 'sparkles', color: '#3b82f6', plan: '', used: 0, unit: 'tokens', updatedAt: now },
        { id: uid(), name: 'ElevenLabs', category: 'voice', icon: 'mic', color: '#8b5cf6', plan: '', used: 0, unit: 'chars', updatedAt: now }
      ],
      actions: []
    }
  };
}
