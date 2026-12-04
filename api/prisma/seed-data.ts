import type { HealthRecordType } from '@prisma/client';

/** `species` is the name of a row in `species` (the migration creates Cachorro, Gato and Outro). */
type SeedPet = { name: string; species: string; breed: string | null };

export const SEED_OWNERS: { name: string; phone: string; pets: SeedPet[] }[] = [
  {
    name: 'Carlos Menezes',
    phone: '92991234567',
    pets: [
      { name: 'Rex', species: 'Cachorro', breed: 'Labrador' },
      { name: 'Mel', species: 'Cachorro', breed: 'Vira-lata' },
    ],
  },
  {
    name: 'Ana Beatriz Lima',
    phone: '92988776655',
    pets: [{ name: 'Luna', species: 'Gato', breed: 'Siamês' }],
  },
  {
    name: 'Rafael Souza',
    phone: '92993450011',
    pets: [
      { name: 'Thor', species: 'Cachorro', breed: 'Pastor-alemão' },
      { name: 'Nina', species: 'Cachorro', breed: 'Shih-tzu' },
    ],
  },
  {
    name: 'Juliana Prado',
    phone: '92981112233',
    pets: [{ name: 'Bidu', species: 'Outro', breed: 'Calopsita' }],
  },
  {
    name: 'Marcos Tavares',
    phone: '92992223344',
    pets: [
      { name: 'Bolt', species: 'Cachorro', breed: 'Border collie' },
      { name: 'Pipoca', species: 'Cachorro', breed: 'Poodle' },
      { name: 'Frajola', species: 'Gato', breed: null },
    ],
  },
  {
    name: 'Fernanda Rocha',
    phone: '92984445566',
    pets: [{ name: 'Amora', species: 'Cachorro', breed: 'Golden retriever' }],
  },
  {
    name: 'Pedro Henrique Alves',
    phone: '92995556677',
    pets: [{ name: 'Simba', species: 'Gato', breed: 'Persa' }],
  },
  {
    name: 'Larissa Nogueira',
    phone: '92986667788',
    pets: [
      { name: 'Paçoca', species: 'Cachorro', breed: 'Beagle' },
      { name: 'Toddy', species: 'Cachorro', breed: 'Dachshund' },
    ],
  },
  { name: 'Thiago Barbosa', phone: '92997778899', pets: [] },
  {
    name: 'Camila Ferreira',
    phone: '92988889900',
    pets: [{ name: 'Kiara', species: 'Cachorro', breed: 'Husky siberiano' }],
  },
];

/** `daysAgo` counts back from today in the hotel's time zone. */
export const SEED_HEALTH_RECORDS: {
  pet: string;
  type: HealthRecordType;
  daysAgo: number;
  description: string;
}[] = [
  {
    pet: 'Rex',
    type: 'VACCINE',
    daysAgo: 24,
    description: 'V10, reforço anual.',
  },
  {
    pet: 'Rex',
    type: 'ALLERGY',
    daysAgo: 104,
    description: 'Alergia a frango: ração só de cordeiro.',
  },
  {
    pet: 'Rex',
    type: 'CONSULTATION',
    daysAgo: 184,
    description: 'Check-up sem alterações.',
  },
  {
    pet: 'Thor',
    type: 'NOTE',
    daysAgo: 47,
    description: 'Fica agitado com outros machos; preferir canil isolado.',
  },
  { pet: 'Thor', type: 'VACCINE', daysAgo: 60, description: 'Antirrábica.' },
  {
    pet: 'Luna',
    type: 'VACCINE',
    daysAgo: 94,
    description: 'Quíntupla felina.',
  },
  {
    pet: 'Luna',
    type: 'MEDICATION',
    daysAgo: 30,
    description: 'Vermífugo, dose única.',
  },
  {
    pet: 'Amora',
    type: 'CONSULTATION',
    daysAgo: 12,
    description: 'Retorno da otite; liberada para hospedagem.',
  },
];

/** The daily rate before the current one, and how many days ago it changed. */
export const PREVIOUS_DAILY_RATE = {
  amount: '65.00',
  changedDaysAgo: 90,
} as const;

/** `start` in days from today (negative = past). Pets of the same stay share one owner. */
export const SEED_STAYS: {
  pets: string[];
  start: number;
  nights: number;
  cancelled?: boolean;
}[] = [
  { pets: ['Rex', 'Mel'], start: -150, nights: 5 },
  { pets: ['Luna'], start: -140, nights: 3 },
  { pets: ['Thor'], start: -128, nights: 7 },
  { pets: ['Bolt', 'Pipoca'], start: -117, nights: 4 },
  { pets: ['Amora'], start: -105, nights: 2 },
  { pets: ['Simba'], start: -98, nights: 6 },
  { pets: ['Paçoca', 'Toddy'], start: -90, nights: 3 },
  { pets: ['Kiara'], start: -82, nights: 4 },
  { pets: ['Rex'], start: -71, nights: 3 },
  { pets: ['Bidu'], start: -66, nights: 5 },
  { pets: ['Frajola'], start: -58, nights: 2 },
  { pets: ['Thor', 'Nina'], start: -50, nights: 6 },
  { pets: ['Luna'], start: -44, nights: 4 },
  { pets: ['Amora'], start: -38, nights: 3 },
  { pets: ['Bolt'], start: -31, nights: 5 },
  { pets: ['Paçoca'], start: -27, nights: 2 },
  { pets: ['Kiara'], start: -22, nights: 4 },
  { pets: ['Simba'], start: -18, nights: 3 },
  { pets: ['Mel'], start: -14, nights: 2 },
  { pets: ['Pipoca'], start: -11, nights: 4 },
  { pets: ['Bidu'], start: -8, nights: 3 },
  { pets: ['Toddy'], start: -6, nights: 2 },
  { pets: ['Nina'], start: -5, nights: 3 },
  { pets: ['Rex', 'Mel'], start: 0, nights: 4 },
  { pets: ['Luna'], start: 0, nights: 2 },
  { pets: ['Amora'], start: 0, nights: 5 },
  { pets: ['Thor', 'Nina'], start: 3, nights: 4 },
  { pets: ['Simba'], start: 6, nights: 3 },
  { pets: ['Paçoca'], start: 8, nights: 3, cancelled: true },
  { pets: ['Bolt', 'Pipoca'], start: 10, nights: 7 },
  { pets: ['Kiara'], start: 15, nights: 2 },
];
