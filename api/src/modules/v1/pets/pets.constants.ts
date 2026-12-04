import { SPECIES_SELECT } from '../species/species.constants';

export const PET_ERROR_CODES = {
  PET_HAS_HEALTH_RECORDS: 'PET_HAS_HEALTH_RECORDS',
  PET_HAS_RESERVATIONS: 'PET_HAS_RESERVATIONS',
  PET_PHOTO_UNSUPPORTED: 'PET_PHOTO_UNSUPPORTED',
  PET_SHARES_KENNEL: 'PET_SHARES_KENNEL',
} as const;

export const PET_PHOTO = {
  field: 'photo',
  maxBytes: 5 * 1024 * 1024,
  /** Formats read from the file itself, not from the name or the browser's content type. */
  formats: ['jpeg', 'png', 'webp'],
  /** Square profile photo; bigger images are cropped to the center and shrunk. */
  size: 800,
  quality: 80,
  /** Refuses decompression bombs: a tiny file that expands to billions of pixels. */
  maxInputPixels: 40_000_000,
  contentType: 'image/webp',
} as const;

export const PET_LIMITS = { nameLength: 80, breedLength: 80 } as const;

export const PET_SORT_KEYS = ['name', 'owner', 'createdAt'] as const;
export type PetSortKey = (typeof PET_SORT_KEYS)[number];

export const PET_SELECT = {
  id: true,
  name: true,
  species: { select: SPECIES_SELECT },
  breed: true,
  photoKey: true,
  createdAt: true,
  owner: { select: { id: true, name: true, phone: true } },
} as const;
