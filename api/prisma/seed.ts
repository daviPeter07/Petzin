// Example data for development and demos: `npm run prisma:seed` (add `-- --reset` to start over).
// Kennels and the initial daily rate come from the migrations; this only adds people, pets and stays.
import { PrismaClient, ReservationStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_SALT_ROUNDS,
} from '../src/utils/constants/app.constants';
import {
  shiftDate,
  toDbDate,
  todayInTimeZone,
} from '../src/utils/functions/calendar-date.function';
import { fromCents, toCents } from '../src/utils/functions/money.function';
import {
  PREVIOUS_DAILY_RATE,
  SEED_HEALTH_RECORDS,
  SEED_OWNERS,
  SEED_STAYS,
} from './seed-data';

// Same .env as the API; a variable already set in the shell wins.
try {
  process.loadEnvFile();
} catch {
  // No .env: the variables come from the environment.
}

const prisma = new PrismaClient();
const reset = process.argv.includes('--reset');

async function clearExampleData() {
  await prisma.reservationPet.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.healthRecord.deleteMany();
  await prisma.pet.deleteMany();
  await prisma.owner.deleteMany();
  await prisma.kennel.updateMany({ data: { active: true } });
  const initialRate = await prisma.dailyRate.findFirst({
    orderBy: { createdAt: 'asc' },
  });
  if (initialRate)
    await prisma.dailyRate.deleteMany({
      where: { id: { not: initialRate.id } },
    });
}

/** Lowest-numbered kennel free for the whole stay, as the API picks it. */
function kennelFor(
  taken: Map<number, [string, string][]>,
  kennels: number[],
  checkIn: string,
  checkOut: string,
) {
  const number = kennels.find((kennel) =>
    (taken.get(kennel) ?? []).every(
      ([start, end]) => checkOut <= start || checkIn >= end,
    ),
  );
  if (number === undefined)
    throw new Error(`Sem canil livre entre ${checkIn} e ${checkOut}.`);
  taken.set(number, [...(taken.get(number) ?? []), [checkIn, checkOut]]);
  return number;
}

/** The login for the example data; email and password come from SEED_USER_EMAIL and SEED_USER_PASSWORD. */
async function seedUser(): Promise<string | null> {
  const email = process.env.SEED_USER_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_USER_PASSWORD;
  if (!email || !password) return null;
  if (password.length < PASSWORD_MIN_LENGTH) {
    throw new Error(
      `SEED_USER_PASSWORD precisa de pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`,
    );
  }

  const name = process.env.SEED_USER_NAME ?? 'Recepção PetzIn';
  const passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
  // The .env is the source of truth: running the seed again applies a changed password.
  await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash },
    create: { name, email, passwordHash },
  });
  return email;
}

async function main() {
  if (reset) {
    await clearExampleData();
  } else if ((await prisma.owner.count()) > 0) {
    console.log(
      'Já há tutores no banco. Rode `npm run prisma:seed -- --reset` para apagar os dados e recriar.',
    );
    return;
  }

  const today = todayInTimeZone(process.env.HOTEL_TIMEZONE ?? 'America/Manaus');
  const day = (offset: number) => shiftDate(today, offset);

  const login = await seedUser();

  const species = new Map(
    (await prisma.species.findMany({ select: { id: true, name: true } })).map(
      (item) => [item.name, item.id],
    ),
  );
  const pets = new Map<string, { id: string; ownerId: string }>();
  for (const owner of SEED_OWNERS) {
    const created = await prisma.owner.create({
      data: {
        name: owner.name,
        phone: owner.phone,
        pets: {
          create: owner.pets.map((pet) => ({
            name: pet.name,
            breed: pet.breed,
            speciesId: species.get(pet.species)!,
          })),
        },
      },
      include: { pets: { select: { id: true, name: true } } },
    });
    for (const pet of created.pets)
      pets.set(pet.name, { id: pet.id, ownerId: created.id });
  }

  await prisma.healthRecord.createMany({
    data: SEED_HEALTH_RECORDS.map((record) => ({
      petId: pets.get(record.pet)!.id,
      type: record.type,
      recordedOn: toDbDate(day(-record.daysAgo)),
      description: record.description,
    })),
  });

  // The current rate is the latest row; the older one dates the stays before the change.
  const currentRate = await prisma.dailyRate.findFirstOrThrow({
    orderBy: { createdAt: 'desc' },
  });
  const rateChange = day(-PREVIOUS_DAILY_RATE.changedDaysAgo);
  await prisma.dailyRate.create({
    data: {
      amount: PREVIOUS_DAILY_RATE.amount,
      createdAt: new Date(
        `${day(-PREVIOUS_DAILY_RATE.changedDaysAgo - 60)}T12:00:00Z`,
      ),
    },
  });

  const kennels = await prisma.kennel.findMany({
    select: { id: true, number: true },
    orderBy: { number: 'asc' },
  });
  const kennelId = new Map(kennels.map((kennel) => [kennel.number, kennel.id]));
  const taken = new Map<number, [string, string][]>();

  for (const stay of SEED_STAYS) {
    const checkIn = day(stay.start);
    const checkOut = day(stay.start + stay.nights);
    const ownerId = pets.get(stay.pets[0])!.ownerId;
    const rate =
      checkIn < rateChange
        ? PREVIOUS_DAILY_RATE.amount
        : currentRate.amount.toFixed(2);
    const status = stay.cancelled
      ? ReservationStatus.CANCELLED
      : ReservationStatus.CONFIRMED;
    const number = stay.cancelled
      ? kennels[0].number
      : kennelFor(
          taken,
          kennels.map((kennel) => kennel.number),
          checkIn,
          checkOut,
        );

    const reservation = await prisma.reservation.create({
      data: {
        ownerId,
        kennelId: kennelId.get(number)!,
        checkIn: toDbDate(checkIn),
        checkOut: toDbDate(checkOut),
        nights: stay.nights,
        dailyRate: rate,
        totalAmount: fromCents(toCents(rate) * stay.nights),
        status,
        cancelledAt: stay.cancelled ? new Date() : null,
        createdAt: new Date(`${day(Math.min(stay.start, 0) - 7)}T15:00:00Z`),
      },
    });
    await prisma.reservationPet.createMany({
      data: stay.pets.map((name, index) => ({
        reservationId: reservation.id,
        petId: pets.get(name)!.id,
        ownerId,
        slot: index + 1,
        checkIn: toDbDate(checkIn),
        checkOut: toDbDate(checkOut),
        status,
      })),
    });
  }

  console.log(
    `Seed pronto: ${SEED_OWNERS.length} tutores, ${pets.size} pets, ${SEED_STAYS.length} reservas.`,
  );
  console.log(
    login
      ? `Login: ${login}`
      : 'Sem SEED_USER_EMAIL/SEED_USER_PASSWORD no .env: nenhum login criado.',
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
