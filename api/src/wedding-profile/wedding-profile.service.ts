import { Injectable } from '@nestjs/common';
import { Prisma, type WeddingProfile as WeddingProfileRow } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CeremonyDto, GiftAccountDto, UpdateWeddingProfileDto } from './dto/update-wedding-profile.dto';

export interface WeddingProfile {
  brideName: string;
  groomName: string;
  brideFather: string;
  brideMother: string;
  groomFather: string;
  groomMother: string;
  weddingDate: string;
  ceremonies: CeremonyDto[];
  giftAccounts: GiftAccountDto[];
  updatedAt: string | null;
}

const EMPTY: WeddingProfile = {
  brideName: '',
  groomName: '',
  brideFather: '',
  brideMother: '',
  groomFather: '',
  groomMother: '',
  weddingDate: '',
  ceremonies: [],
  giftAccounts: [],
  updatedAt: null,
};

const asList = <T>(value: Prisma.JsonValue | null): T[] => (Array.isArray(value) ? (value as unknown as T[]) : []);

const toProfile = (row: WeddingProfileRow | null): WeddingProfile =>
  row
    ? {
        brideName: row.brideName,
        groomName: row.groomName,
        brideFather: row.brideFather,
        brideMother: row.brideMother,
        groomFather: row.groomFather,
        groomMother: row.groomMother,
        weddingDate: row.weddingDate,
        ceremonies: asList<CeremonyDto>(row.ceremonies),
        giftAccounts: asList<GiftAccountDto>(row.giftAccounts),
        updatedAt: row.updatedAt.toISOString(),
      }
    : EMPTY;

@Injectable()
export class WeddingProfileService {
  constructor(private prisma: PrismaService) {}

  /** Chưa có hồ sơ thì trả về hồ sơ trống (không tạo dòng). */
  async get(userId: string): Promise<WeddingProfile> {
    return toProfile(await this.prisma.weddingProfile.findUnique({ where: { userId } }));
  }

  async update(userId: string, dto: UpdateWeddingProfileDto): Promise<WeddingProfile> {
    const { ceremonies, giftAccounts, ...fields } = dto;
    const data = {
      ...fields,
      ...(ceremonies && { ceremonies: ceremonies as unknown as Prisma.InputJsonValue }),
      ...(giftAccounts && { giftAccounts: giftAccounts as unknown as Prisma.InputJsonValue }),
    };
    const row = await this.prisma.weddingProfile.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
    return toProfile(row);
  }
}
