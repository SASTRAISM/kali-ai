/*
 * Content for the lab sections on the homepage.
 *
 * Anything not confirmed yet is left out (undefined). The page then shows a
 * clearly marked placeholder ("Date to be confirmed", an empty photo frame),
 * so filling in a value here is all it takes to replace it.
 *
 * Photos go in public/lab/ and are referenced as lab('file-name.jpg').
 * Dates use 'YYYY-MM' or 'YYYY-MM-DD'; milestones are sorted newest first,
 * and entries without a date keep their order at the end.
 */

const lab = (file: string) => `${import.meta.env.BASE_URL}lab/${file}`

export type MilestoneKind = 'award' | 'funding' | 'event' | 'international'

export type Milestone = {
  id: string
  kind: MilestoneKind
  title: string
  detail: string
  date?: string
  photo?: string
  photoHint: string
}

export type Visit = {
  id: string
  tag: 'Mentor' | 'Visit'
  names: string
  affiliation: string
  note?: string
  date?: string
  photo?: string
  photoHint: string
}

export type Member = {
  name: string
  role: string
  /** 'YYYY-MM'. Leave out if not known yet. */
  start?: string
  /** 'YYYY-MM'. Leave out while the person is still at the lab. */
  end?: string
  photo?: string
}

export const inauguration = {
  title: 'Kauvery Labs, VV126 AI and Robotics Lab',
  summary: [
    'Kauvery Labs works out of the VV126 AI and Robotics Lab at SASTRA (Shanmugha Arts, Science, Technology and Research Academy), Thanjavur, alongside SARADHI AI, founded and directed by Dr. T. Venkatesh.',
    'Students and interns at the lab build foundation models, physical AI and robotics systems, including the products shown above.',
  ],
  date: undefined as string | undefined,
  chiefGuest: 'Dr. S. Vaidhyasubramaniam, Vice-Chancellor, SASTRA Deemed University' as string | undefined,
  photos: [lab('inauguration-ribbon.jpg'), lab('inauguration-lamp.jpg'), lab('inauguration-team.jpg'), lab('inauguration-tour.jpg')] as (string | undefined)[],
  photoHints: ['Ribbon cutting at the inauguration', 'Lamp lighting at the inauguration', 'Talking with the team at the inauguration', 'Lab tour during the inauguration'],
}

export const milestones: Milestone[] = [
  {
    id: 'ieee-space-2026',
    kind: 'award',
    title: 'Best Paper Award at IEEE SPACE 2026',
    detail: 'Recognised at the IEEE SPace, Aerospace and defenCE Conference, held in Bengaluru.',
    photoHint: 'Award presentation',
  },
  {
    id: 'tic-funding',
    kind: 'funding',
    title: '₹49.50 lakh funding support for GridShield AI',
    detail:
      'Funding support letter under the Technology Innovation Centre (TIC), supported by TCS Foundation, received during the inauguration of the TCS Indo-Japan Centre of Excellence.',
    photoHint: 'Receiving the funding letter',
  },
  {
    id: 'esummit-26',
    kind: 'event',
    title: 'Showcased at the E-Summit ’26 Startup Expo',
    detail: 'SARADHI AI was showcased at the startup expo.',
    photoHint: 'Expo stall',
  },
  {
    id: 'bharat-bodhan-2026',
    kind: 'event',
    title: 'Presented at the Bharat Bodhan AI Conclave 2026',
    detail: 'SARADHI AI was presented at the conclave.',
    photoHint: 'Conclave presentation',
  },
  {
    id: 'japan-academic-visit',
    kind: 'international',
    title: 'Academic visit to Japan',
    detail:
      'Dr. T. Venkatesh, Founder and Director of SARADHI AI, visited Kobe University, RIKEN and the University of Hyogo.',
    photoHint: 'Visit in Japan',
  },
]

export const visits: Visit[] = [
  {
    id: 'ramprakash-ramamoorthy',
    tag: 'Mentor',
    names: 'Mr. Ramprakash Ramamoorthy',
    affiliation: 'Director, AI Research at Zoho and ManageEngine',
    note: 'Mentor to SARADHI AI',
    photo: lab('zoho-visit.jpg'),
    photoHint: 'Mentoring session',
  },
  {
    id: 'iit-gandhinagar',
    tag: 'Visit',
    names: 'Dr. Anup Kalbalia and Dr. Neeldhara Misra',
    affiliation: 'Indian Institute of Technology Gandhinagar',
    note: 'Visited Kauvery Labs',
    photo: lab('iit-gandhinagar-visit.jpg'),
    photoHint: 'Visit photo',
  },
  {
    id: 'microchip',
    tag: 'Visit',
    names: 'Microchip Technology',
    affiliation: 'Representatives visited Kauvery Labs',
    photo: lab('microchip-visit.jpg'),
    photoHint: 'Visit photo',
  },
]

/*
 * Everyone who has worked at the lab. The page splits them into "Current team"
 * (no end date, or an end date in the current month or later) and "Past",
 * by today's date, so people move across on their own when their period ends.
 */
export const team: Member[] = [
  { name: 'Nithyakalyani', role: 'Research Associate and Project Manager (full time)', start: '2025-06' },
  { name: 'Nikil PS', role: 'AI Fullstack Developer', start: '2025-12' },
  { name: 'Nalla Perumal Aayush C', role: 'AI Forward Deployed Engineer', start: '2026-12' },
  { name: 'Mithun', role: 'Virtual Laboratory Developer', start: '2026-12' },
  { name: 'Deepak', role: 'Virtual Laboratory Developer', start: '2026-12' },
  { name: 'Abhishek', role: 'Physical AI Intern', start: '2026-06', end: '2026-12' },
  { name: 'Harish Kumar', role: 'Physical AI Intern', start: '2026-06', end: '2026-12' },
  { name: 'Mohita Varshini S', role: 'Intern', start: '2026-01', end: '2026-11' },
  { name: 'Vasantham Sowmya', role: 'Intern', start: '2026-01', end: '2026-11' },
  { name: 'Shabari M', role: 'Intern', start: '2026-06', end: '2026-07' },
  { name: 'Varshini S', role: 'Intern', start: '2026-06', end: '2026-07' },
  { name: 'Sakthi S', role: 'Intern', start: '2026-01', end: '2026-06' },
  { name: 'Challagandla Anantha Pavan', role: 'LLM Engineering Intern', start: '2025-12', end: '2026-06' },
  { name: 'Sangam Jayavardhan Reddy', role: 'LLM Engineering Intern (Lead)', start: '2025-12', end: '2026-06' },
  { name: 'Susrith Jonnalagadda', role: 'AI Fullstack Engineer (Consultant)', start: '2025-03', end: '2025-12' },
  { name: 'Sai Tejeshwar Reddy Tera', role: 'AI Fullstack Engineer (Consultant)', start: '2025-03', end: '2025-12' },
  { name: 'Manas Nair', role: 'AI Engineer', start: '2025-03', end: '2025-12' },
]

/** Short facts for the strip under the Products row. */
export const highlights = [
  { value: 'Best Paper', label: 'IEEE SPACE 2026, Bengaluru', target: 'milestones' },
  { value: '₹49.50 lakh', label: 'TIC funding support, backed by TCS Foundation', target: 'milestones' },
  { value: 'On stage', label: 'E-Summit ’26 Startup Expo and Bharat Bodhan AI Conclave 2026', target: 'milestones' },
  { value: 'Mentored by', label: 'Mr. Ramprakash Ramamoorthy, Zoho and ManageEngine', target: 'visits' },
]

export { lab as labMedia }
