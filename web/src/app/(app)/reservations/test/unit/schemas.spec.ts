import { describe, expect, it } from 'vitest';
import { reservationFormSchema } from '@/app/(app)/reservations/utils/schemas';

const sharesKennel: Record<string, boolean> = {
  rex: true,
  mel: true,
  luna: false,
};
const schema = reservationFormSchema({
  today: '2026-12-03',
  canShare: (id) => sharesKennel[id],
});
const valid = {
  ownerId: 'o1',
  petIds: ['rex'],
  checkIn: '2026-12-10',
  checkOut: '2026-12-15',
};

const messageOf = (values: typeof valid) =>
  schema.safeParse(values).error?.issues.map((issue) => issue.message);

describe('reservationFormSchema', () => {
  it('aceita uma reserva válida', () => {
    expect(schema.safeParse(valid).success).toBe(true);
  });

  it('aceita dois cachorros no mesmo canil', () => {
    expect(schema.safeParse({ ...valid, petIds: ['rex', 'mel'] }).success).toBe(
      true,
    );
  });

  it('recusa gato dividindo canil', () => {
    expect(messageOf({ ...valid, petIds: ['rex', 'luna'] })).toEqual([
      'Dois pets só dividem canil se forem cachorros.',
    ]);
  });

  it('recusa entrada no passado e saída antes da entrada', () => {
    expect(
      messageOf({ ...valid, checkIn: '2026-12-01', checkOut: '2026-11-30' }),
    ).toEqual([
      'A entrada não pode ser no passado.',
      'A saída precisa ser depois da entrada.',
    ]);
  });

  it('sem o "hoje" da API ainda carregado, deixa a checagem de passado para o servidor', () => {
    const loading = reservationFormSchema({
      canShare: (id) => sharesKennel[id],
    });
    const result = loading.safeParse({ ...valid, checkIn: '2026-12-01' });
    expect(result.success).toBe(true);
  });

  it('recusa mais de 90 diárias', () => {
    expect(messageOf({ ...valid, checkOut: '2027-03-20' })).toEqual([
      'Uma reserva tem no máximo 90 diárias.',
    ]);
  });
});
