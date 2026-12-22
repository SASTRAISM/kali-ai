import { Award, FileBadge, Globe, HandCoins, Images, Play, Plane, Presentation, School, Trophy, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { inauguration, milestones, team, visits, type Member, type MilestoneKind, recognitions, type Recognition } from '../../data/lab'
import { formatDate } from '../../lib/formatDate'
import { allPhotos, galleryCategories, getAlbum, photoIndex, type GalleryCategory, type GalleryPhoto } from '../../data/gallery'
import { Lightbox } from './Lightbox'
import { DateLabel, Pending, PhotoFrame } from './LabPlaceholders'

const KIND: Record<MilestoneKind, { label: string; icon: LucideIcon }> = {
  award: { label: 'Award', icon: Award },
  grant: { label: 'Grant', icon: Plane },
  funding: { label: 'Funding', icon: HandCoins },
  competition: { label: 'Competition', icon: Trophy },
  event: { label: 'Showcase', icon: Presentation },
  international: { label: 'International', icon: Globe },
  outreach: { label: 'Outreach', icon: School },
  team: { label: 'Team', icon: Users },
}

/** Newest first; entries without a date keep their order at the end. */
const sortedMilestones = milestones
  .map((item, index) => ({ item, index }))
  .sort((a, b) => {
    if (a.item.date && b.item.date) return b.item.date.localeCompare(a.item.date)
    if (a.item.date) return -1
    if (b.item.date) return 1
    return a.index - b.index
  })
  .map(({ item }) => item)

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const monthLabel = (value: string) => {
  const [year, month] = value.split('-').map(Number)
  return `${SHORT_MONTHS[month - 1] ?? ''} ${year}`
}
const periodLabel = (member: Member) =>
  member.start ? `${monthLabel(member.start)} to ${member.end ? monthLabel(member.end) : 'present'}` : undefined

/** Current = has a start and either no end yet or an end in this month or later (worked out on the visitor's own date). */
function splitTeam(members: Member[]) {
  const now = new Date()
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const current = members.filter((m) => m.start && (!m.end || m.end >= thisMonth))
  const past = members
    .map((m, index) => ({ m, index }))
    .filter(({ m }) => !current.includes(m))
    .sort((a, b) => (b.m.end ?? '').localeCompare(a.m.end ?? '') || a.index - b.index)
    .map(({ m }) => m)
  return { current, past }
}

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

/** Wraps a photo so clicking it opens an album; shows a "+N photos" tag when there is more than one. */
function AlbumTrigger({ count, onOpen, label, children }: { count: number; onOpen: () => void; label: string; children: ReactNode }) {
  return (
    <button type="button" onClick={onOpen} aria-label={label} className="group/album relative block h-full w-full cursor-zoom-in">
      {children}
      {count > 1 && (
        <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-[#171717]/80 px-2.5 py-1 text-[11px] font-medium text-[#FAFAFA] backdrop-blur transition-colors group-hover/album:bg-[#FACC15] group-hover/album:text-[#171717]">
          <Images className="h-3.5 w-3.5" aria-hidden="true" />
          {count} photos
        </span>
      )}
    </button>
  )
}

const AWARD_GROUPS = [
  { id: 'award', title: 'Awards and honours', items: recognitions.filter((item) => item.group === 'award') },
  { id: 'competition', title: 'Competitions', items: recognitions.filter((item) => item.group === 'competition') },
].filter((group) => group.items.length > 0)

/** One award or competition: certificate (or event photo, or a trophy panel) on top, details below. */
function RecognitionCard({ item, onOpen }: { item: Recognition; onOpen: (albumId: string | undefined, index?: number) => void }) {
  const certificate = item.certificate
    ? getAlbum(item.certificate.albumId)?.photos[photoIndex(item.certificate.albumId, item.certificate.n)]
    : undefined
  const photo = !certificate ? getAlbum(item.photoAlbum)?.photos[0] : undefined
  const media = certificate ?? photo
  const open = () =>
    item.certificate ? onOpen(item.certificate.albumId, photoIndex(item.certificate.albumId, item.certificate.n)) : onOpen(item.photoAlbum, 0)
  const extraPhotos = certificate && getAlbum(item.photoAlbum)

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white/90 transition-colors duration-300 hover:border-[#FACC15]">
      <div className="relative aspect-[4/3] shrink-0 overflow-hidden border-b border-[#E5E5E5]">
        {media ? (
          <button
            type="button"
            onClick={open}
            aria-label={`${certificate ? 'View certificate' : 'View photo'}: ${item.title}`}
            className={`group block h-full w-full cursor-zoom-in overflow-hidden ${certificate ? 'bg-white' : 'bg-[#F5F5F5]'}`}
          >
            <img
              src={media.thumb}
              alt={media.alt}
              loading="lazy"
              className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${certificate ? 'object-contain p-4' : 'object-cover'}`}
            />
            {certificate && (
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-[#171717]/80 px-2.5 py-1 text-[11px] font-medium text-[#FAFAFA] backdrop-blur transition-colors group-hover:bg-[#FACC15] group-hover:text-[#171717]">
                <FileBadge className="h-3.5 w-3.5" aria-hidden="true" />
                Certificate
              </span>
            )}
          </button>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#FFF8E1] via-[#FEF3C7] to-[#FFFBEB] px-6 text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-white/80 text-[#A16207]">
              <Trophy className="h-7 w-7" aria-hidden="true" />
            </span>
            <span className="bg-gradient-to-r from-[#CA8A04] via-[#FACC15] to-[#A16207] bg-clip-text text-2xl font-semibold tracking-tight text-transparent">
              {item.result}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="rounded-full bg-[#171717] px-2.5 py-0.5 text-[11px] font-semibold text-[#FACC15]">{item.result}</span>
          {item.when ? <span className="text-xs font-medium text-[#737373]">{item.when}</span> : <DateLabel date={item.date} />}
        </div>
        <h4 className="mt-3 text-base leading-6 font-semibold tracking-tight text-[#171717]">{item.title}</h4>
        {item.host && <p className="mt-0.5 text-sm text-[#737373]">{item.host}</p>}
        <p className="mt-2 text-sm leading-6 text-[#525252]">{item.detail}</p>
        {extraPhotos && (
          <button
            type="button"
            onClick={() => onOpen(item.photoAlbum, 0)}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 self-start text-sm font-medium text-[#A16207] underline-offset-4 transition-colors hover:text-[#171717] hover:underline"
          >
            <Images className="h-4 w-4" aria-hidden="true" />
            {extraPhotos.photos.length > 1 ? 'View photos' : 'View photo'}
          </button>
        )}
      </div>
    </li>
  )
}

const GALLERY_PAGE = 12

function SectionHeading({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-3xl">
      <p className="text-xs font-medium tracking-[0.14em] text-[#A16207] uppercase">{label}</p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#171717] md:text-4xl">{title}</h2>
      {children && <p className="mt-4 text-base leading-7 text-[#525252]">{children}</p>}
    </div>
  )
}

export function LabSection() {
  const [mainPhoto, ...sidePhotos] = inauguration.photos
  const [mainHint, ...sideHints] = inauguration.photoHints
  const { current, past } = splitTeam(team)
  const [viewer, setViewer] = useState<{ photos: GalleryPhoto[]; index: number } | null>(null)
  const [filter, setFilter] = useState<GalleryCategory | 'All'>('All')
  const [shown, setShown] = useState(GALLERY_PAGE)
  const inaugurationAlbum = getAlbum('inauguration')
  const openAlbum = (id: string | undefined, index = 0) => {
    const album = getAlbum(id)
    if (album && album.photos.length > 0) setViewer({ photos: album.photos, index: Math.min(index, album.photos.length - 1) })
  }
  const filtered = filter === 'All' ? allPhotos : allPhotos.filter((photo) => photo.category === filter)

  return (
    <div id="lab">
      {/* The lab and its inauguration */}
      <section className="border-y border-[#E5E5E5] bg-[#FAFAFA]">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-16 sm:px-5 md:grid-cols-[1fr_1.2fr] md:gap-10 md:px-8 md:py-24">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#A16207] uppercase">The lab</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#171717] md:text-4xl">{inauguration.title}</h2>
            <div className="mt-5 space-y-4">
              {inauguration.summary.map((paragraph) => (
                <p key={paragraph.slice(0, 24)} className="text-base leading-7 text-[#525252]">
                  {paragraph}
                </p>
              ))}
            </div>
            <p className="mt-6 text-sm leading-6 text-[#404040]">
              <span className="font-medium">Inaugurated</span>
              {inauguration.date && <> on {formatDate(inauguration.date)}</>}
              {inauguration.chiefGuest && (
                <>
                  {' '}
                  by <span className="font-medium text-[#171717]">{inauguration.chiefGuest}</span>
                </>
              )}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-3 aspect-video overflow-hidden rounded-2xl">
              {inaugurationAlbum ? (
                <AlbumTrigger count={inaugurationAlbum.photos.length} onOpen={() => openAlbum('inauguration', 0)} label="Open inauguration photos">
                  <PhotoFrame src={mainPhoto} hint={mainHint} alt="Inauguration of the lab" className="rounded-2xl" />
                </AlbumTrigger>
              ) : (
                <PhotoFrame src={mainPhoto} hint={mainHint} alt="Inauguration of the lab" className="rounded-2xl" />
              )}
            </div>
            {sidePhotos.map((photo, index) => (
              <div key={sideHints[index]} className="aspect-[4/3] overflow-hidden rounded-xl">
                {inaugurationAlbum ? (
                  <AlbumTrigger count={0} onOpen={() => openAlbum('inauguration', index + 1)} label={`Open photo: ${sideHints[index]}`}>
                    <PhotoFrame src={photo} hint={sideHints[index]} alt={sideHints[index]} className="rounded-xl" />
                  </AlbumTrigger>
                ) : (
                  <PhotoFrame src={photo} hint={sideHints[index]} alt={sideHints[index]} className="rounded-xl" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Achievements and milestones (no photos) */}
      <section id="milestones" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-5 md:px-8 md:py-24">
        <SectionHeading label="Achievements" title="Recognition and milestones" />

        <ol className="mt-10 grid gap-x-8 gap-y-3 md:grid-cols-2">
          {sortedMilestones.map((item) => {
            const kind = KIND[item.kind]
            const Icon = kind.icon
            return (
              <li
                key={item.id}
                className="flex gap-4 rounded-xl border border-[#E5E5E5] bg-white/90 p-4 transition-colors duration-300 hover:border-[#FACC15] sm:p-5"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] text-[#A16207]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-[11px] font-semibold tracking-wide text-[#A16207] uppercase">{kind.label}</span>
                    {item.when ? <span className="text-xs font-medium text-[#737373]">{item.when}</span> : <DateLabel date={item.date} />}
                  </div>
                  <h3 className="mt-1.5 text-base leading-6 font-semibold tracking-tight text-[#171717]">{item.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#525252]">{item.detail}</p>
                  {getAlbum(item.albumId) && (
                    <button
                      type="button"
                      onClick={() => openAlbum(item.albumId, item.albumIndex ?? 0)}
                      className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#A16207] underline-offset-4 transition-colors hover:text-[#171717] hover:underline"
                    >
                      <Images className="h-4 w-4" aria-hidden="true" />
                      {item.albumLabel ?? 'View photos'}
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      {/* Awards, competitions and certificates */}
      <section id="awards" className="border-t border-[#E5E5E5] bg-[#FAFAFA]">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-5 md:px-8 md:py-24">
          <SectionHeading label="Awards" title="Awards, competitions and certificates" />

          {AWARD_GROUPS.map((group) => (
            <div key={group.id} className="mt-12 first-of-type:mt-10">
              <h3 className="text-lg font-semibold tracking-tight text-[#171717]">
                {group.title}
                <span className="ml-2 text-sm font-medium text-[#A3A3A3]">{group.items.length}</span>
              </h3>
              <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((item) => (
                  <RecognitionCard key={item.id} item={item} onOpen={openAlbum} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Mentors and honourable visits */}
      <section id="visits" className="border-y border-[#E5E5E5] bg-gradient-to-br from-[#FFF8E1] via-[#FEF3C7] to-[#FFFBEB]">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-5 md:px-8 md:py-24">
          <SectionHeading label="Mentors and visits" title="People who have guided and visited the lab" />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visits.map((visit) => (
              <article key={visit.id} className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white/90">
                <div className="aspect-video">
                  {getAlbum(visit.albumId) ? (
                    <AlbumTrigger
                      count={getAlbum(visit.albumId)?.photos.length ?? 0}
                      onOpen={() => openAlbum(visit.albumId)}
                      label={`Open photos: ${visit.names}`}
                    >
                      <PhotoFrame src={visit.photo} hint={visit.photoHint} alt={visit.names} />
                    </AlbumTrigger>
                  ) : (
                    <PhotoFrame src={visit.photo} hint={visit.photoHint} alt={visit.names} />
                  )}
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        visit.tag === 'Mentor' ? 'bg-[#171717] text-[#FAFAFA]' : 'border border-[#E5E5E5] text-[#404040]'
                      }`}
                    >
                      {visit.tag}
                    </span>
                    <DateLabel date={visit.date} />
                  </div>
                  <h3 className="mt-3 text-lg font-semibold tracking-tight text-[#171717]">{visit.names}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#525252]">{visit.affiliation}</p>
                  {visit.note && <p className="mt-1 text-sm leading-6 text-[#404040]">{visit.note}</p>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-5 md:px-8 md:py-24">
        <SectionHeading label="Team" title="People who build at the lab" />
        {[
          { heading: 'Current team', members: current },
          { heading: 'Past interns and consultants', members: past },
        ].map(
          (group) =>
            group.members.length > 0 && (
              <div key={group.heading} className="mt-10">
                <h3 className="text-sm font-semibold tracking-wide text-[#404040]">{group.heading}</h3>
                <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {group.members.map((member) => {
                    const period = periodLabel(member)
                    return (
                      <li
                        key={member.name}
                        className="flex flex-col items-start gap-3 rounded-xl border border-[#E5E5E5] bg-white/90 p-4 sm:flex-row"
                      >
                        <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FEF3C7] text-sm font-semibold text-[#A16207] ring-2 ring-white">
                          {member.photo ? (
                            <img src={member.photo} alt={member.name} loading="lazy" className="h-full w-full object-cover" />
                          ) : (
                            initials(member.name)
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm leading-5 font-semibold text-[#171717]">{member.name}</p>
                          <p className="mt-0.5 text-xs leading-5 text-[#525252]">{member.role}</p>
                          {period ? (
                            <p className="text-xs leading-5 text-[#737373]">{period}</p>
                          ) : (
                            <div className="mt-1">
                              <Pending>Period to be confirmed</Pending>
                            </div>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ),
        )}
      </section>
      {/* Gallery */}
      <section id="gallery" className="border-t border-[#E5E5E5] bg-[#FAFAFA]">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-5 md:px-8 md:py-24">
          <SectionHeading label="Gallery" title="Life at the lab" />

          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter photos">
            {(['All', ...galleryCategories] as const).map((category) => {
              const count = category === 'All' ? allPhotos.length : allPhotos.filter((p) => p.category === category).length
              if (count === 0) return null
              const active = filter === category
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setFilter(category)
                    setShown(GALLERY_PAGE)
                  }}
                  className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
                    active
                      ? 'bg-[#171717] text-[#FAFAFA]'
                      : 'border border-[#D4D4D4] bg-white/80 text-[#404040] hover:border-[#FACC15] hover:bg-[#FEF3C7] hover:text-[#171717]'
                  }`}
                >
                  {category}
                  <span className={`ml-1.5 text-xs ${active ? 'text-[#FACC15]' : 'text-[#A3A3A3]'}`}>{count}</span>
                </button>
              )
            })}
          </div>

          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.slice(0, shown).map((photo, index) => {
              const featured = index === 0 && filtered.length > 4
              return (
                <li
                  key={photo.full}
                  className={`relative overflow-hidden rounded-xl ${photo.contain ? 'border border-[#E5E5E5] bg-white' : 'bg-[#F5F5F5]'} ${
                    featured ? 'col-span-2 aspect-[4/3] sm:row-span-2 sm:aspect-auto' : 'aspect-[4/3]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setViewer({ photos: filtered, index })}
                    aria-label={`Open ${photo.video ? 'video' : 'photo'}: ${photo.caption}`}
                    className="group block h-full w-full cursor-zoom-in"
                  >
                    <img
                      src={photo.thumb}
                      alt={photo.alt}
                      loading="lazy"
                      className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                        photo.contain ? 'object-contain p-2' : 'object-cover'
                      } ${photo.portrait ? 'object-[50%_20%]' : ''}`}
                    />
                    {photo.video && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#171717]/75 text-[#FAFAFA] backdrop-blur transition-colors group-hover:bg-[#FACC15] group-hover:text-[#171717]">
                          <Play className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden="true" />
                        </span>
                      </span>
                    )}
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#171717]/85 via-[#171717]/40 to-transparent px-3 pt-8 pb-2.5 text-left text-xs leading-snug font-medium text-[#FAFAFA] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                      {photo.caption}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          {filtered.length > shown && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShown((value) => value + GALLERY_PAGE)}
                className="cursor-pointer rounded-full border border-[#D4D4D4] bg-white/80 px-6 py-3 text-sm font-medium text-[#404040] transition-all duration-300 hover:border-[#FACC15] hover:bg-[#FEF3C7] hover:text-[#171717]"
              >
                Show more photos ({filtered.length - shown} more)
              </button>
            </div>
          )}
        </div>
      </section>

      {viewer && <Lightbox photos={viewer.photos} startIndex={viewer.index} onClose={() => setViewer(null)} />}
    </div>
  )
}
