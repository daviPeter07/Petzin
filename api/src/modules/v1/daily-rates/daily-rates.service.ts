import { Injectable } from '@nestjs/common';
import { BusinessRuleException } from '@/common/exceptions/business-rule.exception';
import { StateConflictException } from '@/common/exceptions/state-conflict.exception';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import { PrismaService } from '@/prisma/prisma.service';
import { fromCents, toCents } from '@/utils/functions/money.function';
import {
  pageArgs,
  toPaginated,
  type Paginated,
} from '@/utils/functions/paginate.function';
import { CreateDailyRateDto } from './dtos/create-daily-rate.dto';
import { DAILY_RATE_ERROR_CODES } from './daily-rates.constants';
import type { DailyRateResponse } from './types/daily-rate-response.type';

const ORDER = [{ createdAt: 'desc' }, { id: 'desc' }] as const;

type RateRow = {
  id: string;
  amount: { toFixed(digits: number): string };
  createdAt: Date;
};

function toResponse(
  rate: RateRow,
  currentId: string | undefined,
): DailyRateResponse {
  return {
    id: rate.id,
    amount: rate.amount.toFixed(2),
    createdAt: rate.createdAt.toISOString(),
    current: rate.id === currentId,
  };
}

@Injectable()
export class DailyRatesService {
  constructor(private readonly prisma: PrismaService) {}

  async current(): Promise<DailyRateResponse> {
    const rate = await this.prisma.dailyRate.findFirst({ orderBy: [...ORDER] });
    if (!rate) {
      throw new StateConflictException(
        'NO_DAILY_RATE',
        'O hotel ainda não tem diária definida.',
      );
    }
    return toResponse(rate, rate.id);
  }

  async history(
    query: PaginationQueryDto,
  ): Promise<Paginated<DailyRateResponse>> {
    const [rates, total, latest] = await this.prisma.$transaction([
      this.prisma.dailyRate.findMany({
        orderBy: [...ORDER],
        ...pageArgs(query),
      }),
      this.prisma.dailyRate.count(),
      this.prisma.dailyRate.findFirst({
        orderBy: [...ORDER],
        select: { id: true },
      }),
    ]);
    return toPaginated(
      rates.map((rate) => toResponse(rate, latest?.id)),
      total,
      query,
    );
  }

  /** A new rate is a new row: reservations already made keep the rate they copied. */
  async create({ amount }: CreateDailyRateDto): Promise<DailyRateResponse> {
    const cents = toCents(amount);
    if (cents <= 0) {
      throw new BusinessRuleException(
        'DAILY_RATE_NOT_POSITIVE',
        'A diária precisa ser maior que zero.',
      );
    }

    const current = await this.prisma.dailyRate.findFirst({
      orderBy: [...ORDER],
    });
    if (current && toCents(current.amount.toFixed(2)) === cents) {
      throw new BusinessRuleException(
        DAILY_RATE_ERROR_CODES.DAILY_RATE_UNCHANGED,
        'A diária já está com esse valor.',
      );
    }

    const rate = await this.prisma.dailyRate.create({
      data: { amount: fromCents(cents) },
    });
    return toResponse(rate, rate.id);
  }
}
