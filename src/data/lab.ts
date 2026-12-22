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

export type MilestoneKind = 'award' | 'grant' | 'funding' | 'competition' | 'event' | 'international' | 'outreach'

export type Milestone = {
  id: string
  kind: MilestoneKind
  title: string
  detail: string
  /** 'YYYY-MM' or 'YYYY-MM-DD', used for sorting and, if `when` is not set, for display. */
  date?: string
  /** Optional display text for the date, e.g. a range like '19 to 21 July 2026'. */
  when?: string
  /** Album in src/data/gallery.ts with photos or a certificate for this entry. */
  albumId?: string
  /** Opens the album at this photo (0 = first). */
  albumIndex?: number
  /** Label on the link to the album. */
  albumLabel?: string
}

export type Competition = {
  id: string
  /** Short result shown as a badge, e.g. 'Best Paper Award' or 'Finalist'. */
  result: string
  title: string
  /** Who ran it or where it was held. */
  host?: string
  detail: string
  date?: string
  when?: string
  /** Certificate image in src/data/gallery.ts: album and position. */
  certificate?: { albumId: string; index: number }
  /** Event photo album, used when there is no certificate. */
  photoAlbum?: string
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
  /** Album in src/data/gallery.ts opened when the card's photo is clicked. */
  albumId?: string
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
    id: 'tic-funding',
    kind: 'funding',
    title: '₹49.50 lakh funding support for GridShield AI',
    detail:
      'GridShield AI, our innovation for the power sector, received a funding support letter under the Technology Innovation Centre (TIC), supported by TCS Foundation. It was presented by Shri K. Krithivasan, CEO and MD of TCS, at the inauguration of the TCS Indo-Japan Centre of Excellence at SASTRA.',
    date: '2026-11-06',
  },
  {
    id: 'bharat-bodhan-2026',
    kind: 'event',
    title: 'Showcased at the Bharat Bodhan AI Conclave 2026',
    detail:
      'SARADHI AI presented its AI innovations in education at the conclave organised by the Ministry of Education, Government of India, at Bharat Mandapam, New Delhi.',
    date: '2026-02-12',
    when: '12 and 13 February 2026',
  },
  {
    id: 'ieee-appeec-travel-grant',
    kind: 'grant',
    title: 'IEEE PES Region 10 Student Travel Grant',
    detail:
      'Robert Nobili Britto, Ph.D. scholar and TATA Sons ABCDE Fellow at the lab, presented “A Generative AI-Driven CNN–ARIMA Framework for Power Forecasting in PEV-Integrated Smart Grids” at IEEE APPEEC 2026, Singapore, with his travel and stay covered by the grant.',
  },
  {
    id: 'esummit-26',
    kind: 'event',
    albumId: 'startup-expo',
    albumLabel: 'View photo',
    title: 'Presented at the E-Summit ’26 Startup Expo',
    detail:
      'SARADHI AI presented its AI solutions to entrepreneurs, mentors and potential investors, and received a memento from the Entrepreneurship Cell.',
  },
  {
    id: 'saradhi-teacher-workshops',
    kind: 'outreach',
    date: '2026-09-16',
    albumId: 'workshops',
    albumLabel: 'View photos and video',
    title: 'Teacher workshops under SASTRA AI Samudra Mathanam',
    detail:
      'Dr. Venkatesh T trained school teachers on AudioSpark, an AI audio quiz tool for classrooms that works offline on a Jetson device or online from the cloud. The programme is supported by TCS Foundation.',
  },
  {
    id: 'japan-academic-visit',
    kind: 'international',
    title: 'Academic visit to Japan',
    detail:
      'Dr. T. Venkatesh, Founder and Director of SARADHI AI, visited Kobe University, RIKEN and the University of Hyogo.',
  },
]

/** Competitions, in display order. Cards show the certificate if there is one, else an event photo. */
export const competitions: Competition[] = [
  {
    id: 'ieee-space-2026',
    result: 'Best Paper Award',
    title: 'IEEE SPACE 2026',
    host: 'Bengaluru',
    detail:
      'For “Generative AI-Driven Self-Healing and Adaptive Spectrum Management for Resilient Satellite Communications” by Pullela Vaishnavi, Dodda Sri Pujitha, Velmugilan Senthilkumar and Dr. Nithyakalyani Doraiswamy, mentored by Dr. Venkatesh T.',
    date: '2026-07-19',
    when: '19 to 21 July 2026',
  },
  {
    id: 'ieee-edge-ai-challenge',
    result: '4th globally',
    title: 'IEEE Generative AI on Edge AI Challenge',
    detail: 'Team HemoVision from SARADHI AI reached the world-level finals and finished fourth worldwide.',
  },
  {
    id: 'ieee-wie-pitch-2026',
    result: 'Finalist',
    title: '2026 IEEE WIE Big Idea Pitch Competition',
    host: 'IEEE Women in Engineering Committee',
    detail: 'Team HemoVision was recognised as a finalist and received a certificate of appreciation.',
    date: '2026-09',
    certificate: { albumId: 'certificates', index: 1 },
  },
  {
    id: 'lt-ideation-challenge-s2',
    result: 'Grand Finale',
    title: 'L&T Digital Energy Solutions Ideation Challenge Season 2',
    host: 'L&T Power Transmission and Distribution',
    detail: 'The team was selected for the grand finale of the ideation challenge.',
    photoAlbum: 'lt-ideation',
  },
  {
    id: 'ieee-cibcb-2025',
    result: 'Presented in Taiwan',
    title: '2025 IEEE CIS Student Grand Competition',
    host: 'IEEE CIBCB 2025, National Cheng Kung University, Tainan',
    detail:
      'GenLIFE, a generative AI system that analyses EEG signals to help diagnose and manage neurogenetic disorders in rural healthcare. Team: D. Nithyakalyani, Manas M. Nair, Mervath M., Harini M., Subhiksha N. and Nandhini S., mentored by T. Venkatesh and K. Adalarasu.',
    date: '2025-08-20',
    when: '20 to 22 August 2025',
    certificate: { albumId: 'certificates', index: 0 },
  },
]

export const visits: Visit[] = [
  {
    id: 'ramprakash-ramamoorthy',
    albumId: 'zoho-visit',
    tag: 'Mentor',
    names: 'Mr. Ramprakash Ramamoorthy',
    affiliation: 'Director, AI Research at Zoho and ManageEngine',
    note: 'Mentor to SARADHI AI',
    photo: lab('zoho-visit.jpg'),
    photoHint: 'Mentoring session',
  },
  {
    id: 'iit-gandhinagar',
    albumId: 'iit-gandhinagar-visit',
    tag: 'Visit',
    names: 'Dr. Anup Kalbalia and Dr. Neeldhara Misra',
    affiliation: 'Indian Institute of Technology Gandhinagar',
    note: 'Visited Kauvery Labs',
    photo: lab('iit-gandhinagar-visit.jpg'),
    photoHint: 'Visit photo',
  },
  {
    id: 'microchip',
    albumId: 'microchip-visit',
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
  { value: 'Best Paper', label: 'IEEE SPACE 2026, Bengaluru', target: 'competitions' },
  { value: '₹1 Cr', label: 'Total funding support received', target: 'milestones' },
  { value: '4th globally', label: 'IEEE Generative AI on Edge AI Challenge', target: 'competitions' },
  { value: 'Mentored by', label: 'Mr. Ramprakash Ramamoorthy, Zoho and ManageEngine', target: 'visits' },
]

export { lab as labMedia }
