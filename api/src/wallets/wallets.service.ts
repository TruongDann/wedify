import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NotificationType, WithdrawalStatus } from '@prisma/client';
import { formatVnNumber, NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { BankAccountDto } from './dto/bank-account.dto';
import { RequestWithdrawalDto } from './dto/request-withdrawal.dto';

const bankAccountSelect = {
  bankCode: true,
  bankName: true,
  accountNumber: true,
  accountHolder: true,
  updatedAt: true,
} as const;

/** Tên chủ tài khoản như in trên thẻ: chữ in hoa, không dấu, một khoảng trắng giữa các từ. */
const normalizeHolder = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();

const toBankInfo = (account: BankAccountDto) => ({
  bankCode: account.bankCode.toUpperCase(),
  bankName: account.bankName,
  accountNumber: account.accountNumber,
  accountHolder: normalizeHolder(account.accountHolder),
});

/** Yêu cầu đã đến trạng thái này thì không đổi được nữa (tránh hoàn tiền hai lần hoặc chi lại khoản đã hoàn). */
const FINAL_STATUSES: WithdrawalStatus[] = [WithdrawalStatus.PAID, WithdrawalStatus.REJECTED];

@Injectable()
export class WalletsService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  async getMyWallet(userId: string) {
    const wallet = await this.prisma.wallet.upsert({
      where: { userId },
      update: {},
      create: { userId, balance: 0 },
      include: { withdrawals: { orderBy: { requestedAt: 'desc' } } },
    });
    return wallet;
  }

  async getMyWithdrawals(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!wallet) {
      return [];
    }

    return this.prisma.withdrawal.findMany({
      where: { walletId: wallet.id },
      orderBy: { requestedAt: 'desc' },
    });
  }

  // ---- Tai khoan ngan hang nhan tien ----------------------------------------------------------

  getBankAccount(userId: string) {
    return this.prisma.bankAccount.findUnique({ where: { userId }, select: bankAccountSelect });
  }

  saveBankAccount(userId: string, dto: BankAccountDto) {
    const data = toBankInfo(dto);
    return this.prisma.bankAccount.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
      select: bankAccountSelect,
    });
  }

  async deleteBankAccount(userId: string) {
    await this.prisma.bankAccount.deleteMany({ where: { userId } });
    return { deleted: true };
  }

  // "Reserve" so tien ngay luc yeu cau (tru khoi balance kha dung) - tranh Host xin rut 2 lan
  // cung 1 khoan tien trong luc cho Admin duyet (muc 3.15: "duyet payout").
  // Khong gui bankInfo thi rut ve tai khoan da luu; bankInfo luon duoc chep lai vao yeu cau.
  async requestWithdrawal(userId: string, dto: RequestWithdrawalDto) {
    const saved = dto.bankInfo ? null : await this.getBankAccount(userId);
    if (!dto.bankInfo && !saved) {
      throw new BadRequestException('Hãy thêm tài khoản ngân hàng nhận tiền trước khi rút');
    }
    const bankInfo = dto.bankInfo ? toBankInfo(dto.bankInfo) : toBankInfo(saved!);

    return this.prisma.$transaction(async (tx) => {
      // Tru co dieu kien trong cung giao dich: hai yeu cau gui cung luc khong the rut qua so du
      const reserved = await tx.wallet.updateMany({
        where: { userId, balance: { gte: dto.amount } },
        data: { balance: { decrement: dto.amount } },
      });
      if (reserved.count === 0) throw new BadRequestException('Số dư ví không đủ để rút');
      const wallet = await tx.wallet.findUniqueOrThrow({ where: { userId }, select: { id: true } });
      return tx.withdrawal.create({
        data: {
          walletId: wallet.id,
          amount: dto.amount,
          bankInfo,
          status: WithdrawalStatus.PENDING,
        },
      });
    });
  }

  // ---- Admin (muc 3.15: "Quan ly vi/qua ao va yeu cau rut tien cua Host: duyet payout") ----

  findAllWithdrawals(status?: WithdrawalStatus) {
    return this.prisma.withdrawal.findMany({
      where: status ? { status } : {},
      include: { wallet: { include: { user: { select: { email: true, name: true } } } } },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateWithdrawalStatus(id: string, status: WithdrawalStatus) {
    const withdrawal = await this.prisma.withdrawal.findUnique({
      where: { id },
      include: { wallet: { select: { userId: true } } },
    });
    if (!withdrawal) throw new NotFoundException('Không tìm thấy yêu cầu rút tiền');
    if (status === withdrawal.status) return withdrawal;
    if (FINAL_STATUSES.includes(withdrawal.status)) {
      throw new BadRequestException(
        withdrawal.status === WithdrawalStatus.PAID
          ? 'Yêu cầu đã chi trả, không đổi trạng thái được'
          : 'Yêu cầu đã từ chối và hoàn tiền vào ví, không đổi trạng thái được',
      );
    }

    // Tu choi -> hoan tien lai vao vi (da tru luc request), cac trang thai khac khong dong den balance.
    if (status === WithdrawalStatus.REJECTED) {
      await this.prisma.$transaction([
        this.prisma.wallet.update({
          where: { id: withdrawal.walletId },
          data: { balance: { increment: withdrawal.amount } },
        }),
        this.prisma.withdrawal.update({
          where: { id },
          data: { status, processedAt: new Date() },
        }),
      ]);
    } else {
      await this.prisma.withdrawal.update({
        where: { id },
        data: { status, processedAt: new Date() },
      });
    }

    if (status !== withdrawal.status && status !== WithdrawalStatus.PENDING) {
      const amount = `${formatVnNumber(withdrawal.amount)}đ`;
      await this.notifications.createSafe({
        userId: withdrawal.wallet.userId,
        type: NotificationType.WALLET,
        title:
          status === WithdrawalStatus.PAID
            ? `Đã chuyển ${amount} về tài khoản của bạn`
            : status === WithdrawalStatus.APPROVED
              ? `Yêu cầu rút ${amount} đã được duyệt`
              : `Yêu cầu rút ${amount} bị từ chối`,
        body: status === WithdrawalStatus.REJECTED ? 'Số tiền đã được hoàn lại vào ví.' : null,
        link: '/dashboard/wallet',
        refId: withdrawal.id,
      });
    }

    return this.prisma.withdrawal.findUnique({ where: { id } });
  }
}
