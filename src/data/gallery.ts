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

export type GalleryCategory = 'Inauguration' | 'Visits' | 'Team' | 'Meetings' | 'Events' | 'Graduation'

export type GalleryPhoto = {
  thumb: string
  full: string
  alt: string
  caption: string
  album: string
  category: GalleryCategory
  /** Portrait photos are cropped from nearer the top in the grid so faces stay in frame. */
  portrait?: boolean
}

type AlbumSource = {
  id: string
  title: string
  category: GalleryCategory
  /** Photo numbers in display order, plus which ones are portrait. */
  photos: { n: number; portrait?: boolean }[]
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
    photos: [{ n: 1 }, { n: 2 }],
  },
]

export const albums = sources.map((album) => ({
  id: album.id,
  title: album.title,
  category: album.category,
  photos: album.photos.map<GalleryPhoto>(({ n, portrait }) => ({
    thumb: `${base}/${album.id}/${pad(n)}-sm.jpg`,
    full: `${base}/${album.id}/${pad(n)}.jpg`,
    alt: album.alt,
    caption: album.title,
    album: album.id,
    category: album.category,
    portrait,
  })),
}))

export const galleryCategories: GalleryCategory[] = ['Inauguration', 'Visits', 'Team', 'Meetings', 'Events', 'Graduation']

/** Every photo, album by album, for the gallery grid. */
export const allPhotos = albums.flatMap((album) => album.photos)

export function getAlbum(id?: string) {
  return id ? albums.find((album) => album.id === id) : undefined
}
