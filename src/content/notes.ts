// Cross-links to the sister sites, shown on the topic they belong to and on the Sources page.

export interface NoteLink { label: string; url: string }
export interface Note { id: string; name: string; icon: string; hue: number; text: string; links: NoteLink[]; more?: NoteLink[] }

/** Pages carrying guideline links and the author's own text. None in this app. */
export const NOTES: Note[] = [];

/** Where a subject this site leaves out is covered. */
export const ELSEWHERE: Record<string, { text: string; links: NoteLink[] }> = {
  mtbc: { text: 'Treatment of tuberculosis, its regimens and their monitoring are not covered here.', links: [{ label: 'See TB disease on Pulmonary Critical Master', url: 'https://pulmonary-critical-master.vercel.app/learn/tb-disease' }] },
  ntm: { text: 'Treatment of nontuberculous mycobacterial disease is not covered here.', links: [{ label: 'See NTM and lung fungi on Pulmonary Critical Master', url: 'https://pulmonary-critical-master.vercel.app/learn/fungal-ntm' }] },
  'resp-quality': { text: 'Choosing antibiotics for pneumonia is not covered here.', links: [{ label: 'See community-acquired pneumonia on Pulmonary Critical Master', url: 'https://pulmonary-critical-master.vercel.app/learn/cap' }, { label: 'See hospital and ventilator pneumonia', url: 'https://pulmonary-critical-master.vercel.app/learn/hap-vap' }] },
  'virus-dx': { text: 'Treatment of influenza, COVID-19 and other respiratory viruses is not covered here.', links: [{ label: 'See respiratory viruses on Pulmonary Critical Master', url: 'https://pulmonary-critical-master.vercel.app/learn/resp-virus' }] },
};
