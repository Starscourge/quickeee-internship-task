import type { Era, EraId, KindId, VariantId } from '@/types'

/** Oldest first: the dial relies on this order. */
export const eras: Era[] = [
  { id: 'egypt', name: 'Ancient Egypt', span: '1540 to 30 BCE' },
  { id: 'classical', name: 'Greece and Rome', span: '625 BCE to 400 CE' },
  { id: 'andes', name: 'Andean Peru', span: '200 to 850 CE' },
  { id: 'medieval', name: 'Knights and Castles', span: '1530 to 1620' },
  { id: 'edo', name: 'Samurai Japan', span: '1400 to 1890' },
  { id: 'gilded', name: 'Gilded Europe', span: '1750 to 1902' },
]
export const eraName = (id: EraId) => eras.find((e) => e.id === id)?.name ?? id

export const kinds: { id: KindId; name: string }[] = [
  { id: 'wear', name: 'To wear' },
  { id: 'arms', name: 'Arms and armour' },
  { id: 'home', name: 'For the home' },
  { id: 'pocket', name: 'Pocket-sized' },
]

export const variantInfo: Record<VariantId, { name: string; note: string }> = {
  dug: { name: 'Dug up', note: 'Found in the ground. Patina included.' },
  used: { name: 'Mid-life', note: 'Bought from its second owner. Honest wear.' },
  mint: { name: 'Day it was made', note: 'Bought new, straight from the maker.' },
}
