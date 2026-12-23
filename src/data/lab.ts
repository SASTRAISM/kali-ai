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

export type MilestoneKind = 'award' | 'grant' | 'funding' | 'competition' | 'event' | 'international' | 'outreach' | 'team'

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

export type Recognition = {
  id: string
  /** 'award' for awards, honours and appointments; 'competition' for contests. Decides which group it shows in. */
  group: 'award' | 'competition'
  /** Short result shown as a badge, e.g. 'Best Paper Award' or 'Finalist'. */
  result: string
  title: string
  /** Who ran it or where it was held. */
  host?: string
  detail: string
  date?: string
  when?: string
  /** Certificate in src/data/gallery.ts: album and photo number. */
  certificate?: { albumId: string; n: number }
  /** Event photos. Shown on the card when there is no certificate, else linked under the text. */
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
      'GridShield AI, an agentic cyber-physical intelligence platform for smart grids, received a funding support letter under the Technology Innovation Centre (TIC), supported by TCS Foundation. It was presented by Shri K. Krithivasan, CEO and MD of TCS, at the inauguration of the TCS Indo-Japan Centre of Excellence at SASTRA. The project runs through Kauverylabs Technologies Pvt. Ltd., with Dr. G. Balasubramanian and Dr. T. Venkatesh as principal investigators and Dr. N. Hemavathi and Dr. Arun Kumar as co-investigators.',
    date: '2026-11-06',
    albumId: 'gridshield',
    albumLabel: 'View announcement',
  },
  {
    id: 'bharat-bodhan-2026',
    kind: 'event',
    title: 'Showcased at the Bharat Bodhan AI Conclave 2026',
    detail:
      'SARADHI AI showcased its SARA and TARA systems at the conclave organised by the Ministry of Education, Government of India, at Bharat Mandapam, New Delhi.',
    albumId: 'bharat-bodhan',
    albumLabel: 'View poster',
    date: '2026-02-12',
    when: '12 and 13 February 2026',
  },
  {
    id: 'ieee-appeec-travel-grant',
    kind: 'grant',
    title: 'IEEE PES Region 10 Student Travel Grant',
    detail:
      'Robert Nobili Britto, Ph.D. scholar and TATA Sons ABCDE Fellow at the lab, presented “A Generative AI-Driven CNN–ARIMA Framework for Power Forecasting in PEV-Integrated Smart Grids” at the 18th IEEE APPEEC, Singapore, with his airfare and stay covered by the grant.',
    date: '2026-08-23',
    when: '23 to 26 August 2026',
    albumId: 'appeec-2026',
    albumLabel: 'View announcement',
  },
  {
    id: 'esummit-26',
    kind: 'event',
    albumId: 'startup-expo',
    albumLabel: 'View photos',
    date: '2026-03-13',
    when: '13 to 15 March 2026',
    title: 'Presented at the E-Summit ’26 Startup Expo',
    detail:
      'SARADHI AI presented its AI solutions to entrepreneurs, mentors and potential investors, and received a memento from the Entrepreneurship Cell, SASTRA.',
  },
  {
    id: 'saradhi-teacher-workshops',
    kind: 'outreach',
    date: '2026-09-16',
    albumId: 'workshops',
    albumLabel: 'View photos and video',
    title: 'Teacher workshops under SASTRA AI Samudra Mathanam',
    detail:
      'Dr. Venkatesh T trained school teachers on AudioSpark, an AI audio quiz tool for classrooms that works offline on a Jetson device or online from the cloud. The programme is funded by TCS Foundation as a joint initiative of TATA and SASTRA.',
  },
  {
    id: 'sastraism-first-interns',
    kind: 'team',
    date: '2026-01-21',
    albumId: 'sastraism',
    albumLabel: 'View poster',
    title: 'First lead interns of SASTRAISM',
    detail:
      'Challagandla Anantha Pavan and Sangam Jayavardhan Reddy joined SASTRA AI Samudra Mathanam (SASTRAISM) as the first lead interns on the TARA module, from 21 January to 30 June 2026.',
  },
  {
    id: 'japan-academic-visit',
    kind: 'international',
    title: 'Academic visit to Japan',
    detail:
      'Dr. T. Venkatesh, Founder and Director of SARADHI AI, visited Kobe University, RIKEN and the University of Hyogo.',
  },
]

/** Awards and competitions, in display order within each group. Cards show the certificate if there is one. */
export const recognitions: Recognition[] = [
  {
    id: 'ieee-space-2026',
    group: 'award',
    result: 'Best Paper Award',
    title: 'IEEE SPACE 2026',
    host: 'IEEE AESS Bangalore Chapter, Bengaluru',
    detail:
      'For “Generative AI-Driven Self-Healing and Adaptive Spectrum Management for Resilient Satellite Communications” by Pullela Vaishnavi, Velmugilan Senthilkumar, Pullela Giridhar, Dodda Sri Pujitha, Nithyakalyani D and Dr. Venkatesh T.',
    date: '2026-07-19',
    when: '19 to 21 July 2026',
    certificate: { albumId: 'certificates', n: 5 },
  },
  {
    id: 'ieee-ised-2025',
    group: 'award',
    result: 'Best Paper Award',
    title: '13th IEEE ISED 2025',
    host: 'National Institute of Technology Raipur',
    detail:
      'Nithyakalyani D, for “Explainable AI for Classifying Human Leg Movement Patterns in Load-Carrying Scenarios” in the Medical and Healthcare Embedded Devices track.',
    date: '2025-12-17',
    when: '17 to 19 December 2025',
    certificate: { albumId: 'certificates', n: 6 },
  },
  {
    id: 'ieee-cis-vice-chair',
    group: 'award',
    result: 'Vice Chair',
    title: 'IEEE CIS Strategic Planning Subcommittee, 2025–26',
    host: 'IEEE Computational Intelligence Society',
    detail: 'Dr. T. Venkatesh was appointed Vice Chair of the subcommittee, which turns the society’s strategic plans into working initiatives.',
    certificate: { albumId: 'certificates', n: 11 },
  },
  {
    id: 'tic-entrepreneurship-track',
    group: 'award',
    result: 'Awarded',
    title: 'Entrepreneurship and Innovation Track, Technology Innovation Centre at SASTRA',
    host: 'Supported by TCS Foundation',
    detail: 'Awarded to Dr. G.R. Brindha and Dr. T. Venkatesh.',
    date: '2025-12-19',
    certificate: { albumId: 'certificates', n: 8 },
  },
  {
    id: 'guru-sreshta-2025',
    group: 'award',
    result: 'Guru Sreshta Award',
    title: 'Guru Sreshta Award 2025',
    host: 'SASTRA Deemed University',
    detail: 'Dr. T. Venkatesh, for exemplary teaching during the academic year 2024–25.',
    when: 'Academic year 2024–25',
    certificate: { albumId: 'certificates', n: 9 },
  },
  {
    id: 'iesa-scholarship-2023',
    group: 'award',
    result: 'Scholarship',
    title: '2023 IESA Emerging Tech Scholarship',
    host: 'IESA Academy, with IEEE IAS and IEEE PES Pune Section',
    detail:
      'Robert Nobili Britto T, Ph.D. scholar at SASTRA, was one of the recipients, for post-graduate research in energy storage, e-mobility and green hydrogen.',
    when: '2023',
    certificate: { albumId: 'certificates', n: 10 },
  },
  {
    id: 'ieee-edge-ai-challenge',
    group: 'competition',
    result: '4th globally',
    title: 'IEEE Generative AI on Edge AI Challenge',
    detail: 'Team HemoVision from SARADHI AI reached the world-level finals and finished fourth worldwide.',
  },
  {
    id: 'ieee-wie-pitch-2026',
    group: 'competition',
    result: 'Finalist',
    title: '2026 IEEE WIE Big Idea Pitch Competition',
    host: 'IEEE Women in Engineering',
    detail:
      'Team HemoVision was a finalist and received a certificate of appreciation. Teams Herculean and GenLIFE AI from the lab also took part.',
    date: '2026-09',
    certificate: { albumId: 'certificates', n: 2 },
  },
  {
    id: 'lt-ideation-challenge-s2',
    group: 'competition',
    result: 'Grand Finale',
    title: 'L&T Digital Energy Solutions Ideation Challenge Season 2',
    host: 'L&T Power Transmission and Distribution',
    detail: 'Team Grid Narrator AI, led by Dr. Venkatesh T, took part in the grand finale.',
    date: '2025-07-24',
    certificate: { albumId: 'certificates', n: 7 },
    photoAlbum: 'lt-ideation',
  },
  {
    id: 'ieee-cibcb-2025',
    group: 'competition',
    result: 'Presented in Taiwan',
    title: '2025 IEEE CIS Student Grand Competition',
    host: 'IEEE CIBCB 2025, National Cheng Kung University, Tainan',
    detail:
      'GenLIFE, a generative AI system that analyses EEG signals to help diagnose and manage neurogenetic disorders in rural healthcare. Team: D. Nithyakalyani, Manas M. Nair, Mervath M., Harini M., Subhiksha N. and Nandhini S., mentored by T. Venkatesh and K. Adalarasu.',
    date: '2025-08-20',
    when: '20 to 22 August 2025',
    certificate: { albumId: 'certificates', n: 1 },
    photoAlbum: 'cibcb-2025',
  },
]

export const visits: Visit[] = [
  {
    id: 'ramprakash-ramamoorthy',
    albumId: 'zoho-visit',
    tag: 'Mentor',
    names: 'Mr. Ramprakash Ramamoorthy',
    affiliation: 'Director of AI Research, Zoho Corporation and ManageEngine',
    note: 'Leads Zoho’s central AI team at Zoho Labs.',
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
/** Team portraits live in public/team/<slug>.jpg, cropped square around the face (240 × 240). */
const teamPhoto = (slug: string) => `${import.meta.env.BASE_URL}team/${slug}.jpg`

export const team: Member[] = [
  { name: 'Nithyakalyani', role: 'Research Associate and Project Manager (full time)', start: '2025-06' },
  { name: 'Nikil PS', role: 'AI Fullstack Developer', start: '2025-12', photo: teamPhoto('nikil-ps') },
  { name: 'Nalla Perumal Aayush C', role: 'AI Forward Deployed Engineer', start: '2026-12', photo: teamPhoto('nalla-perumal-aayush-c') },
  { name: 'Mithun', role: 'Virtual Laboratory Developer', start: '2026-12' },
  { name: 'Deepak', role: 'Virtual Laboratory Developer', start: '2026-12' },
  { name: 'Abhishek', role: 'Physical AI Intern', start: '2026-06', end: '2026-12', photo: teamPhoto('abhishek') },
  { name: 'Harish Kumar', role: 'Physical AI Intern', start: '2026-06', end: '2026-12', photo: teamPhoto('harish-kumar') },
  { name: 'Mohita Varshini S', role: 'Intern', start: '2026-01', end: '2026-11', photo: teamPhoto('mohita-varshini-s') },
  { name: 'Vasantham Sowmya', role: 'Intern', start: '2026-01', end: '2026-11', photo: teamPhoto('vasantham-sowmya') },
  { name: 'Shabari M', role: 'Intern', start: '2026-06', end: '2026-07', photo: teamPhoto('shabari-m') },
  { name: 'Varshini S', role: 'Intern', start: '2026-06', end: '2026-07', photo: teamPhoto('varshini-s') },
  { name: 'Sakthi S', role: 'Intern', start: '2026-01', end: '2026-06', photo: teamPhoto('sakthi-s') },
  { name: 'Challagandla Anantha Pavan', role: 'LLM Engineering Intern', start: '2025-12', end: '2026-06' },
  { name: 'Sangam Jayavardhan Reddy', role: 'LLM Engineering Intern (Lead)', start: '2025-12', end: '2026-06', photo: teamPhoto('sangam-jayavardhan-reddy') },
  { name: 'Susrith Jonnalagadda', role: 'AI Fullstack Engineer (Consultant)', start: '2025-03', end: '2025-12', photo: teamPhoto('susrith-jonnalagadda') },
  { name: 'Sai Tejeshwar Reddy Tera', role: 'AI Fullstack Engineer (Consultant)', start: '2025-03', end: '2025-12', photo: teamPhoto('sai-tejeshwar-reddy-tera') },
  { name: 'Manas Nair', role: 'AI Engineer', start: '2025-03', end: '2025-12', photo: teamPhoto('manas-nair') },
]

/** Short facts for the strip under the Products row. */
export const highlights = [
  { value: '2 Best Paper Awards', label: 'IEEE SPACE 2026 and IEEE ISED 2025', target: 'awards' },
  { value: '₹1 Cr', label: 'Total funding support received', target: 'milestones' },
  { value: '4th globally', label: 'IEEE Generative AI on Edge AI Challenge', target: 'awards' },
  {
    value: 'Mentored by',
    label: 'Mr. Ramprakash Ramamoorthy, Director of AI Research at Zoho Corporation and ManageEngine',
    target: 'visits',
  },
]

export { lab as labMedia }

/** Where the lab is, and the company's official links. Used by the SASTRA band and the footer. */
export const labLocation = {
  name: 'VV126 AI & Robotics Lab',
  place: 'SASTRA Deemed University, Thanjavur',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=SASTRA%20Deemed%20University%2C%20Thanjavur',
}

export const linkedinUrl = 'https://www.linkedin.com/company/saradhiai/posts/'
