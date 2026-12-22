/*
 * Photo albums for the lab.
 *
 * Each photo has two files in public/gallery/<album>/:
 *   NN-sm.jpg  small version (about 640 px) for cards and the grid
 *   NN.jpg     large version (up to 1600 px) for the full-screen viewer
 *
 * To add photos, drop the two files into the album folder and add the number
 * to `photos` below. A new album also needs an entry in `albums`.
 * The visit and inauguration cards open their album through `albumId`.
 */

export type GalleryCategory =
  | 'Inauguration'
  | 'Awards'
  | 'Announcements'
  | 'Workshops'
  | 'Visits'
  | 'Events'
  | 'Graduation'
  | 'Team'
  | 'Meetings'

export type GalleryPhoto = {
  /** Photo number within its album (the file name), used to point at one photo. */
  n: number
  thumb: string
  full: string
  alt: string
  caption: string
  album: string
  category: GalleryCategory
  /** Portrait photos are cropped from nearer the top in the grid so faces stay in frame. */
  portrait?: boolean
  /** Show the whole image on white instead of cropping it (certificates). */
  contain?: boolean
  /** A short clip: the thumb is its cover, and the viewer plays it with sound and controls. */
  video?: string
}

type PhotoSource = {
  n: number
  portrait?: boolean
  contain?: boolean
  video?: boolean
  /** Overrides the album's caption and alt text for this one photo. */
  caption?: string
  alt?: string
}

type AlbumSource = {
  id: string
  title: string
  category: GalleryCategory
  /** Photo numbers in display order, with any per-photo details. */
  photos: PhotoSource[]
  alt: string
}

const base = `${import.meta.env.BASE_URL}gallery`
const pad = (n: number) => String(n).padStart(2, '0')

const sources: AlbumSource[] = [
  {
    id: 'inauguration',
    title: 'Inauguration of the lab',
    category: 'Inauguration',
    alt: 'Inauguration of the Kauvery Labs VV126 AI and Robotics Lab',
    photos: [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 4 }, { n: 5 }],
  },
  {
    id: 'certificates',
    title: 'Certificates',
    category: 'Awards',
    alt: 'Certificate',
    photos: [
      {
        n: 1,
        contain: true,
        caption: 'IEEE CIBCB 2025, 2025 IEEE CIS Student Grand Competition, Tainan, Taiwan',
        alt: 'Certificate of participation for GenLIFE at the 2025 IEEE CIS Student Grand Competition, IEEE CIBCB 2025',
      },
      {
        n: 2,
        contain: true,
        caption: 'Team HemoVision, finalist in the 2026 IEEE WIE Big Idea Pitch Competition',
        alt: 'IEEE Women in Engineering certificate of appreciation for Team HemoVision as a finalist',
      },
      {
        n: 3,
        contain: true,
        caption: 'Team Herculean, 2026 IEEE WIE Big Idea Pitch Competition',
        alt: 'IEEE Women in Engineering certificate of participation for Team Herculean',
      },
      {
        n: 4,
        contain: true,
        caption: 'Team GenLIFE AI, 2026 IEEE WIE Big Idea Pitch Competition',
        alt: 'IEEE Women in Engineering certificate of participation for Team GenLIFE AI',
      },
      {
        n: 5,
        contain: true,
        caption: 'Best Paper Award, IEEE SPACE 2026, Bengaluru',
        alt: 'IEEE SPACE 2026 Best Paper Award certificate',
      },
      {
        n: 6,
        contain: true,
        caption: 'Best Paper Award, 13th IEEE ISED 2025, NIT Raipur',
        alt: 'ISED 2025 Best Paper Award certificate for Nithyakalyani D',
      },
      {
        n: 7,
        contain: true,
        caption: 'Team Grid Narrator AI, grand finale of the L&T Ideation Challenge Season 2',
        alt: 'L&T Ideation Challenge Season 2 grand finale certificate of participation',
      },
      {
        n: 8,
        contain: true,
        caption: 'Entrepreneurship and Innovation Track, Technology Innovation Centre at SASTRA',
        alt: 'Technology Innovation Centre award certificate for Dr. G.R. Brindha and Dr. T. Venkatesh',
      },
      {
        n: 9,
        contain: true,
        caption: 'Guru Sreshta Award 2025, Dr. T. Venkatesh',
        alt: 'SASTRA Guru Sreshta Award 2025 for Dr. T. Venkatesh',
      },
      {
        n: 10,
        contain: true,
        caption: '2023 IESA Emerging Tech Scholarship, Robert Nobili Britto T',
        alt: 'IESA Emerging Tech Scholarship 2023 recipients announcement',
      },
      {
        n: 11,
        contain: true,
        caption: 'Vice Chair, IEEE CIS Strategic Planning Subcommittee 2025–26',
        alt: 'IEEE leadership appointment announcement for Dr. T. Venkatesh',
      },
    ],
  },
  {
    id: 'cibcb-2025',
    title: 'Presenting GenLIFE at IEEE CIBCB 2025, Tainan, Taiwan',
    category: 'Awards',
    alt: 'A team member presenting GenLIFE at the 2025 IEEE CIS Student Grand Competition',
    photos: [{ n: 1 }],
  },
  {
    id: 'lt-ideation',
    title: 'Grand Finale, L&T Digital Energy Solutions Ideation Challenge Season 2',
    category: 'Awards',
    alt: 'The team at the grand finale of the L&T Ideation Challenge Season 2',
    photos: [{ n: 1 }],
  },
  {
    id: 'workshops',
    title: 'Teacher workshop on AudioSpark, SASTRA AI Samudra Mathanam',
    category: 'Workshops',
    alt: 'Dr. Venkatesh T leading a workshop for school teachers',
    photos: [
      { n: 1 },
      { n: 2, caption: 'Dr. Venkatesh T explaining how AudioSpark runs offline on a Jetson device or online from the cloud' },
      { n: 3, video: true, caption: 'Dr. Venkatesh T leading the teacher workshop (video)' },
    ],
  },
  {
    id: 'gridshield',
    title: 'GridShield AI, ₹49.50 lakh Technology Innovation Centre funding',
    category: 'Announcements',
    alt: 'GridShield AI funding announcement poster',
    photos: [{ n: 1, contain: true }],
  },
  {
    id: 'appeec-2026',
    title: 'IEEE PES Region 10 Student Travel Grant for APPEEC 2026, Singapore',
    category: 'Announcements',
    alt: 'Travel grant announcement for Robert Nobili Britto',
    photos: [{ n: 1, contain: true }],
  },
  {
    id: 'bharat-bodhan',
    title: 'SARADHI AI at the Bharat Bodhan AI Conclave 2026, New Delhi',
    category: 'Announcements',
    alt: 'Poster on showcasing SARADHI AI at the Bharat Bodhan AI Conclave 2026',
    photos: [{ n: 1, contain: true }],
  },
  {
    id: 'sastraism',
    title: 'First lead interns of SASTRAISM, TARA module',
    category: 'Announcements',
    alt: 'SASTRA AI Samudra Mathanam poster welcoming the first lead interns of the TARA module',
    photos: [{ n: 1, contain: true }],
  },
  {
    id: 'zoho-visit',
    title: 'Mentoring visit, Mr. Ramprakash Ramamoorthy (Zoho and ManageEngine)',
    category: 'Visits',
    alt: 'Mentoring session with the team at the lab',
    photos: [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 4 }],
  },
  {
    id: 'iit-gandhinagar-visit',
    title: 'Visit by Dr. Anup Kalbalia and Dr. Neeldhara Misra, IIT Gandhinagar',
    category: 'Visits',
    alt: 'Group photo with the visiting faculty from IIT Gandhinagar',
    photos: [{ n: 1 }],
  },
  {
    id: 'microchip-visit',
    title: 'Visit by Microchip Technology representatives',
    category: 'Visits',
    alt: 'Microchip Technology representatives seeing a robot demo at the lab',
    photos: [{ n: 1 }, { n: 2 }, { n: 3 }],
  },
  {
    id: 'startup-expo',
    title: 'E-Summit ’26 Startup Expo',
    category: 'Events',
    alt: 'Team receiving a memento from the Entrepreneurship Cell at the Startup Expo',
    photos: [
      { n: 1 },
      {
        n: 2,
        contain: true,
        caption: 'E-Summit ’26 memento from the Entrepreneurship Cell, SASTRA, 13 to 15 March 2026',
        alt: 'Framed E-Summit ’26 memento',
      },
    ],
  },
  {
    id: 'events',
    title: 'At a SASTRA event',
    category: 'Events',
    alt: 'Team members at a SASTRA event',
    photos: [{ n: 1, portrait: true }],
  },
  {
    id: 'class-of-2026',
    title: 'Class of 2026',
    category: 'Graduation',
    alt: 'Graduating students of the Class of 2026 with their mentor',
    photos: [
      { n: 1 },
      { n: 2 },
      { n: 3, caption: 'SASTRA Graduation Day, 4 October 2026', alt: 'Degree presentation on stage at SASTRA Graduation Day' },
      { n: 4, portrait: true, caption: 'Class of 2026, with Dr. Venkatesh T', alt: 'A graduate holding her degree certificate with Dr. Venkatesh T' },
    ],
  },
  {
    id: 'lab-community',
    title: 'The lab community',
    category: 'Team',
    alt: 'Group photo of students and faculty at the lab',
    photos: [{ n: 1 }, { n: 2 }],
  },
  {
    id: 'meetings',
    title: 'Meetings and reviews',
    category: 'Meetings',
    alt: 'Team members meeting at the lab',
    photos: [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 4, portrait: true }, { n: 5 }, { n: 6 }],
  },
]

export const albums = sources.map((album) => ({
  id: album.id,
  title: album.title,
  category: album.category,
  photos: album.photos.map<GalleryPhoto>(({ n, portrait, contain, video, caption, alt }) => ({
    n,
    thumb: `${base}/${album.id}/${pad(n)}-sm.jpg`,
    full: `${base}/${album.id}/${pad(n)}.jpg`,
    alt: alt ?? album.alt,
    caption: caption ?? album.title,
    album: album.id,
    category: album.category,
    portrait,
    contain,
    video: video ? `${base}/${album.id}/${pad(n)}.mp4` : undefined,
  })),
}))

export const galleryCategories: GalleryCategory[] = [
  'Inauguration',
  'Awards',
  'Workshops',
  'Announcements',
  'Visits',
  'Events',
  'Graduation',
  'Team',
  'Meetings',
]

/** Every photo, album by album, for the gallery grid. */
export const allPhotos = albums.flatMap((album) => album.photos)

export function getAlbum(id?: string) {
  return id ? albums.find((album) => album.id === id) : undefined
}

/** Position of photo number `n` in an album, or 0 if it is not there. */
export function photoIndex(albumId: string | undefined, n: number) {
  const index = getAlbum(albumId)?.photos.findIndex((photo) => photo.n === n) ?? -1
  return index < 0 ? 0 : index
}
