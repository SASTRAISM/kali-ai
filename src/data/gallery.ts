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
  | 'Workshops'
  | 'Visits'
  | 'Events'
  | 'Graduation'
  | 'Team'
  | 'Meetings'

export type GalleryPhoto = {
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
    ],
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
    photos: [{ n: 1 }],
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
