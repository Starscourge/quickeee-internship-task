import type { Product, VariantId } from '@/types'

const variants = (dug: [number, number], used: [number, number], mint: [number, number]) => [
  { id: 'dug' as const, price: dug[0], mrp: dug[1] },
  { id: 'used' as const, price: used[0], mrp: used[1] },
  { id: 'mint' as const, price: mint[0], mrp: mint[1] },
]

/**
 * The objects are real and public domain (see `source`). The brands, blurbs and
 * prices are invented. Variants run cheapest first; cards show the first one.
 */
export const products: Product[] = [
  {
    id: "hedgehog-scarab", name: "Hedgehog amulet", brand: "Nile & Daughters", era: "egypt", kind: "pocket", year: -1380,
    blurb: "A lucky hedgehog, carved to be worn. Grumpy about it.",
    variants: variants([749, 1299], [1049, 1699], [1599, 2199]),
    source: { title: "Hedgehog", date: "c. 1391–1353 BCE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1975.24" },
  },
  {
    id: "bronze-cat", name: "Bronze cat, one earring", brand: "Nile & Daughters", era: "egypt", kind: "home", year: -500,
    blurb: "Sits up straight. Knocks nothing off shelves.",
    variants: variants([3499, 4999], [4999, 6999], [7499, 9999]),
    source: { title: "Cat", date: "664–30 BCE OR 664–330 BCE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1942.776" },
  },
  {
    id: "frog-ring", name: "Frog swivel ring", brand: "Amarna Goldworks", era: "egypt", kind: "wear", year: -1345,
    blurb: "A gold frog that spins on its band. The original fidget toy.",
    variants: variants([2199, 3999], [2999, 4999], [4499, 6999]),
    source: { title: "Finger Ring with Frog", date: "c. 1353–1337 BCE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1916.658" },
  },
  {
    id: "hippo-weight", name: "Hippo head weight", brand: "Amarna Goldworks", era: "egypt", kind: "home", year: -1500,
    blurb: "Weighs things. Judges you while it does.",
    variants: variants([899, 1199], [1299, 1699], [1899, 2499]),
    source: { title: "Weight in the Form of a Hippopotamus Head", date: "c. 1540–1296 BCE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1992.114" },
  },
  {
    id: "corinthian-helmet", name: "Corinthian helmet", brand: "Hoplite Supply Co.", era: "classical", kind: "arms", year: -600,
    blurb: "Full face cover, superb profile, no peripheral vision.",
    variants: variants([12499, 17999], [17999, 24999], [28999, 36999]),
    source: { title: "Corinthian Helmet", date: "c. 625–550 BCE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/2024.63" },
  },
  {
    id: "owl-coin", name: "Athenian owl coin", brand: "Agora Change", era: "classical", kind: "pocket", year: -445,
    blurb: "Four drachmas. Both sides shown. Not accepted at checkout.",
    variants: variants([499, 999], [799, 1399], [1299, 1999]),
    source: { title: "Tetradrachm: Head of Athena (obverse); Owl (reverse)", date: "449–440 BCE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1941.296" },
  },
  {
    id: "ram-cup", name: "Ram-head cup", brand: "Symposium Tableware", era: "classical", kind: "home", year: -475,
    blurb: "Has no base, so you cannot put it down until you finish.",
    variants: variants([2799, 3999], [3999, 5499], [5999, 7999]),
    source: { title: "Red-Figure Ram-Head Rhyton (Drinking Vessel): Symposiasts; Satyr and Maenad", date: "c. 480–470 BCE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1988.8" },
  },
  {
    id: "roman-key", name: "Boar-head key", brand: "Via Locksmiths", era: "classical", kind: "pocket", year: 50,
    blurb: "Opens one door, somewhere in the Roman Empire.",
    variants: variants([299, 499], [449, 699], [699, 999]),
    source: { title: "Key", date: "1–100 CE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1952.586" },
  },
  {
    id: "oil-lamp", name: "Bronze oil lamp", brand: "Via Locksmiths", era: "classical", kind: "home", year: 0,
    blurb: "Rub for shine. Nothing else will happen.",
    variants: variants([1199, 1499], [1699, 2199], [2499, 3199]),
    source: { title: "Oil Lamp", date: "c. 50 BCE–50 CE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/2023.104" },
  },
  {
    id: "two-face-flask", name: "Two-faced flask", brand: "Symposium Tableware", era: "classical", kind: "home", year: 250,
    blurb: "One face looks back, one looks ahead. Good for hosts.",
    variants: variants([949, 1899], [1399, 2499], [2199, 3499]),
    source: { title: "Janiform Head Flask", date: "100–400 CE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1923.945" },
  },
  {
    id: "bat-vessel", name: "Big-eared bat bottle", brand: "Moche Valley Kiln", era: "andes", kind: "home", year: 500,
    blurb: "Pours from the top of its head. Screams the whole time.",
    variants: variants([2499, 3299], [3299, 4299], [4799, 5999]),
    source: { title: "Big-Eared Brown Bat Vessel", date: "200–850 CE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/2005.6" },
  },
  {
    id: "llama-vessel", name: "Resting llama bottle", brand: "Moche Valley Kiln", era: "andes", kind: "home", year: 400,
    blurb: "Carries your water and expects no thanks.",
    variants: variants([1899, 2999], [2599, 3799], [3799, 4999]),
    source: { title: "Llama Vessel", date: "c. 200–550 CE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1990.128" },
  },
  {
    id: "sea-lion-vessel", name: "Sea lion pup bottle", brand: "Moche Valley Kiln", era: "andes", kind: "home", year: 600,
    blurb: "Very good boy. Holds about a litre.",
    variants: variants([1799, 2399], [2399, 3199], [3499, 4499]),
    source: { title: "Sea Lion Pup Vessel", date: "200–850 CE", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/2014.375" },
  },
  {
    id: "jousting-glove", name: "Jousting glove, left", brand: "Lance & Sons", era: "medieval", kind: "arms", year: 1545,
    blurb: "For holding reins. One glove, as worn. Dry clean only.",
    variants: variants([4299, 5999], [5999, 7999], [8999, 11999]),
    source: { title: "Jousting Glove (Main-de-Fer Gauntlet)", date: "c.1530–60", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1916.1511.1" },
  },
  {
    id: "savoyard-helmet", name: "Grinning siege helmet", brand: "Lance & Sons", era: "medieval", kind: "arms", year: 1610,
    blurb: "Built to stop bullets and start nightmares.",
    variants: variants([9999, 15999], [14499, 21999], [22999, 31999]),
    source: { title: "Savoyard Helmet (Todenkopf)", date: "c. 1600–20", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/2013.50" },
  },
  {
    id: "egg-watch", name: "Silver egg watch", brand: "Tick & Daughter", era: "medieval", kind: "pocket", year: 1595,
    blurb: "One of the first watches small enough to lose.",
    variants: variants([6499, 7999], [8999, 10999], [13999, 16999]),
    source: { title: "Engraved Egg Watch", date: "1590–1600", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1929.994" },
  },
  {
    id: "crossbow", name: "Prince’s hunting crossbow", brand: "Lance & Sons", era: "medieval", kind: "arms", year: 1560,
    blurb: "Inlaid stock, original pompoms. Yes, pompoms.",
    variants: variants([7999, 11999], [11499, 15999], [18499, 24999]),
    source: { title: "Crossbow of Elector Augustus I of Saxony", date: "c. 1553–73", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1916.1723.a" },
  },
  {
    id: "glaring-mask", name: "Glaring Noh mask", brand: "Okina Stage Supply", era: "edo", kind: "wear", year: 1480,
    blurb: "Tight lips, wide eyes. Ideal for video calls.",
    variants: variants([3299, 4999], [4499, 6499], [6999, 8999]),
    source: { title: "Noh Mask: Ko-beshimi", date: "1392–1573", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1972.70" },
  },
  {
    id: "dragonfly-helmet", name: "Dragonfly helmet", brand: "Wavecrest Armoury", era: "edo", kind: "arms", year: 1750,
    blurb: "Dragonflies only fly forward. So does whoever wears this.",
    variants: variants([18999, 24999], [26999, 34999], [42999, 54999]),
    source: { title: "Helmet (Kawari-kabuto) Surmounted by a Dragonfly", date: "18th century; restorations, 2015", museum: "The Metropolitan Museum of Art", url: "https://www.metmuseum.org/art/collection/search/27591" },
  },
  {
    id: "wave-helmet", name: "Breaking-wave helmet", brand: "Wavecrest Armoury", era: "edo", kind: "arms", year: 1650,
    blurb: "Adds 30 cm to your height and all of it is wave.",
    variants: variants([21999, 33999], [31999, 44999], [49999, 64999]),
    source: { title: "Helmet (Kawari-Kabuto) in the Shape of a Wave", date: "17th century; restorations, 2015", museum: "The Metropolitan Museum of Art", url: "https://www.metmuseum.org/art/collection/search/775457" },
  },
  {
    id: "elephant-tsuba", name: "Elephant sword guard", brand: "Wavecrest Armoury", era: "edo", kind: "arms", year: 1800,
    blurb: "Iron, and an elephant. Sword not included.",
    variants: variants([1499, 1999], [2099, 2799], [3199, 3999]),
    source: { title: "Sword Guard (Tsuba) with Elephant in Pine", date: "c. 1800", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1919.432" },
  },
  {
    id: "mice-inro", name: "Mouse pill case", brand: "Okina Stage Supply", era: "edo", kind: "pocket", year: 1880,
    blurb: "A mouse on the case, a mouse on the cord. Beans included.",
    variants: variants([999, 1799], [1499, 2399], [2299, 3299]),
    source: { title: "Inro (Case) with Mice and Beans", date: "late 1800s", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1916.885" },
  },
  {
    id: "clock-box", name: "Snuff box with a clock", brand: "Ticktock Frères", era: "gilded", kind: "pocket", year: 1750,
    blurb: "Tells you exactly how long you have been showing off.",
    variants: variants([8499, 10999], [11999, 14999], [18999, 22999]),
    source: { title: "Snuff Box with Clock", date: "c. 1750", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/2009.75" },
  },
  {
    id: "fob-watch", name: "Pearl-edged watch", brand: "Ticktock Frères", era: "gilded", kind: "pocket", year: 1813,
    blurb: "The back is the good side. The front only tells time.",
    variants: variants([5499, 8999], [7999, 11999], [12499, 16999]),
    source: { title: "Watch", date: "1813", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1964.416" },
  },
  {
    id: "lapis-egg", name: "Lapis Easter egg", brand: "Maison Ovale", era: "gilded", kind: "pocket", year: 1888,
    blurb: "Opens along the pearls. Do not boil.",
    variants: variants([74999, 99999], [99999, 129999], [149999, 189999]),
    source: { title: "Lapis Lazuli Easter Egg", date: "c. 1885–90", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1966.436.a" },
  },
  {
    id: "lily-comb", name: "Lily of the valley comb", brand: "Maison Ovale", era: "gilded", kind: "wear", year: 1900,
    blurb: "Carved horn with enamel bells. Makes hair look like an event.",
    variants: variants([1299, 1999], [1899, 2699], [2999, 3999]),
    source: { title: "Lily of the Valley Comb", date: "c. 1900", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/1981.49" },
  },
  {
    id: "peacock-lamp", name: "Peacock lamp", brand: "Maison Ovale", era: "gilded", kind: "home", year: 1902,
    blurb: "Bright enough to read by, if you can stop looking at it.",
    variants: variants([44999, 59999], [59999, 79999], [94999, 119999]),
    source: { title: "Peacock Table Lamp", date: "c. 1902", museum: "The Cleveland Museum of Art", url: "https://clevelandart.org/art/2018.281" },
  },
]

const byId = new Map(products.map((p) => [p.id, p]))
export const findProduct = (id: string) => byId.get(id)
export const findVariant = (id: string, variant: VariantId) => byId.get(id)?.variants.find((v) => v.id === variant)

export const cutout = (id: string) => `/relics/${id}.webp`
export const photo = (id: string) => `/relics/${id}-photo.webp`
