"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { App, Button, Form, Input, InputNumber, Space, Tag } from "antd";
import { ArrowLeft, Clock, History, Wallet } from "lucide-react";
import {
  api,
  fetchWallet,
  formatDate,
  formatNumber,
  formatVnd,
  useDashboardQuery,
  type Withdrawal,
} from "@/features/dashboard/api";
import { useDashboardSession } from "@/features/dashboard/session";
import { Callout, Card, DataTable, EmptyState, ErrorState, Illustration, PageHeader, StatCard } from "@/features/dashboard/ui";

interface HeartInfo {
  receivedHearts: number;
  heartBalance: number;
  /** Tiền nhận được cho mỗi tim khi đổi, theo gói hiện tại (0 = gói chưa đổi được) */
  cashoutRateVnd: number;
  sharePercent: number;
  planName: string;
}

const WITHDRAW_STATUS: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Đang xử lý", color: "gold" },
  APPROVED: { label: "Đã duyệt", color: "blue" },
  PAID: { label: "Đã thanh toán", color: "green" },
  REJECTED: { label: "Từ chối", color: "red" },
};

const MIN_WITHDRAW = 50_000;

interface WithdrawForm {
  amount: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export default function WalletPage() {
  const { message } = App.useApp();
  const { me } = useDashboardSession();
  const [form] = Form.useForm<WithdrawForm>();
  const [submitting, setSubmitting] = useState(false);
  const [exchangeAmount, setExchangeAmount] = useState<number | null>(null);
  const [exchanging, setExchanging] = useState(false);

  const { data, loading, error, reload } = useDashboardQuery(async () => {
    const [wallet, hearts] = await Promise.all([
      fetchWallet(),
      api<HeartInfo>("/hearts/me").catch(() => null),
    ]);
    return { wallet, hearts };
  });

  const balance = data?.wallet.balance ?? 0;
  const withdrawals = useMemo(() => data?.wallet.withdrawals ?? [], [data]);
  const hearts = data?.hearts ?? { receivedHearts: 0, heartBalance: 0, cashoutRateVnd: 0, sharePercent: 0, planName: "" };
  // Gói Free nhận 0% giá trị quà tim: tim vẫn giữ trong ví, nâng gói thì đổi được
  const canExchange = hearts.cashoutRateVnd > 0;
  const paid = withdrawals.filter((w) => w.status === "PAID").reduce((sum, w) => sum + Number(w.amount), 0);
  const pending = withdrawals
    .filter((w) => w.status === "PENDING" || w.status === "APPROVED")
    .reduce((sum, w) => sum + Number(w.amount), 0);

  // Điền sẵn tài khoản ngân hàng của lần rút gần nhất
  const lastBank = withdrawals.find((w) => w.bankInfo?.accountNumber)?.bankInfo;

  const exchangeHearts = async () => {
    if (!exchangeAmount) return;
    setExchanging(true);
    try {
      const result = await api<{ vnd: number }>("/hearts/exchange", {
        method: "POST",
        body: JSON.stringify({ hearts: exchangeAmount }),
      });
      message.success(`Đã đổi ${formatNumber(exchangeAmount)} tim thành ${formatVnd(result.vnd)} vào số dư`);
      setExchangeAmount(null);
      await reload();
    } catch (err) {
      message.error(err instanceof Error ? err.message : "Đổi tim thất bại, hãy thử lại");
    } finally {
      setExchanging(false);
    }
  };

  const requestWithdrawal = async (values: WithdrawForm) => {
    setSubmitting(true);
    try {
      await api("/wallet/withdrawals", {
        method: "POST",
        body: JSON.stringify({
          amount: Number(values.amount),
          bankInfo: {
            bankName: values.bankName.trim(),
            accountNumber: values.accountNumber.trim(),
            accountHolder: values.accountHolder.trim(),
          },
        }),
      });
      message.success("Đã gửi yêu cầu rút tiền. Wedify sẽ xử lý trong thời gian sớm nhất.");
      form.resetFields(["amount"]);
      await reload();
    } catch (err) {
      message.error(err instanceof Error ? err.message : "Yêu cầu rút tiền thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Link
        href="/dashboard/gifts"
        className="mb-3 inline-flex items-center gap-1 text-[13px] font-semibold text-ink-3! hover:text-ink! transition-colors"
      >
        <ArrowLeft size={14} /> Quà tặng
      </Link>
      <PageHeader title="Ví & rút tiền" description="Theo dõi số dư, đổi tim và gửi yêu cầu rút về ngân hàng." />

      {error && <ErrorState message={error} onRetry={reload} />}

      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard highlight icon={Wallet} illustration="wallet" label="Số dư hiện tại" loading={loading} value={formatVnd(balance)} />
        <StatCard icon={History} label="Đã rút" loading={loading} value={formatVnd(paid)} />
        <StatCard icon={Clock} label="Đang chờ duyệt" loading={loading} value={formatVnd(pending)} />
      </div>

      <Card
        className="mb-4!"
        title="Tim nhận được từ quà tặng"
        description={
          !data?.hearts
            ? undefined
            : canExchange
              ? `Gói ${hearts.planName} nhận ${hearts.sharePercent}% giá trị quà: 1 tim = ${formatVnd(hearts.cashoutRateVnd)}. Tiền sau khi đổi được cộng vào số dư.`
              : `Gói ${hearts.planName} chưa đổi được tim nhận được ra tiền. Tim vẫn được giữ trong ví.`
        }
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-2 text-2xl font-semibold text-ink tabular-nums">
            <Illustration name="hearts-exchange" size={56} />
            {formatNumber(hearts.receivedHearts)} tim
          </div>
          <Space.Compact className="md:ml-auto md:w-105!">
            <InputNumber
              min={1}
              max={hearts.receivedHearts || undefined}
              disabled={!canExchange}
              value={exchangeAmount}
              onChange={(value) => setExchangeAmount(value ? Math.floor(Number(value)) : null)}
              placeholder="Số tim muốn đổi"
              className="w-full!"
              addonAfter={exchangeAmount ? `= ${formatVnd(exchangeAmount * hearts.cashoutRateVnd)}` : undefined}
            />
            <Button
              type="primary"
              loading={exchanging}
              disabled={!canExchange || !exchangeAmount || exchangeAmount > hearts.receivedHearts}
              onClick={exchangeHearts}
            >
              Đổi sang tiền
            </Button>
          </Space.Compact>
        </div>
        {data?.hearts && !canExchange && (
          <Callout
            className="mt-4"
            action={
              <Link href="/dashboard/plan">
                <Button type="primary" shape="round" size="small">
                  Xem gói
                </Button>
              </Link>
            }
          >
            Nâng cấp gói để đổi tim ra tiền và rút về ngân hàng. Mỗi gói nhận một phần trăm giá trị quà khác nhau, tính theo gói lúc bạn đổi.
          </Callout>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div id="withdraw" className="scroll-mt-20 lg:col-span-5">
          <Card title="Yêu cầu rút tiền" description={`Tối thiểu ${formatVnd(MIN_WITHDRAW)} mỗi lần.`}>
            <Form<WithdrawForm>
              form={form}
              layout="vertical"
              requiredMark={false}
              onFinish={requestWithdrawal}
              initialValues={{
                bankName: lastBank?.bankName ?? "",
                accountNumber: lastBank?.accountNumber ?? "",
                accountHolder: lastBank?.accountHolder ?? (me?.name ?? "").toUpperCase(),
              }}
              key={lastBank?.accountNumber ?? "empty"}
            >
              <Form.Item
                label="Số tiền muốn rút"
                name="amount"
                rules={[
                  { required: true, message: "Nhập số tiền muốn rút" },
                  { type: "number", min: MIN_WITHDRAW, message: `Tối thiểu ${formatVnd(MIN_WITHDRAW)}` },
                  { type: "number", max: balance, message: "Vượt quá số dư hiện tại" },
                ]}
              >
                <InputNumber<number>
                  className="w-full!"
                  step={50_000}
                  formatter={(value) => `${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
                  parser={(value) => Number(value?.replace(/\./g, "")) || 0}
                  addonAfter="đ"
                  placeholder="500.000"
                />
              </Form.Item>
              <Form.Item label="Ngân hàng" name="bankName" rules={[{ required: true, message: "Nhập tên ngân hàng" }]}>
                <Input placeholder="VD: Vietcombank" />
              </Form.Item>
              <Form.Item label="Số tài khoản" name="accountNumber" rules={[{ required: true, message: "Nhập số tài khoản" }]}>
                <Input inputMode="numeric" placeholder="VD: 0123456789" />
              </Form.Item>
              <Form.Item label="Tên chủ tài khoản" name="accountHolder" rules={[{ required: true, message: "Nhập tên chủ tài khoản" }]}>
                <Input placeholder="VD: NGUYEN VAN AN" />
              </Form.Item>
              <Button type="primary" htmlType="submit" block loading={submitting} disabled={balance < MIN_WITHDRAW}>
                {balance < MIN_WITHDRAW ? "Số dư chưa đủ để rút" : "Gửi yêu cầu rút tiền"}
              </Button>
            </Form>
          </Card>
        </div>

        <div id="history" className="scroll-mt-20 lg:col-span-7">
          <DataTable<Withdrawal>
            rowKey="id"
            loading={loading}
            dataSource={withdrawals}
            total={`${formatNumber(withdrawals.length)} yêu cầu rút tiền`}
            empty={<EmptyState illustration="empty-history" title="Chưa có giao dịch nào" description="Các yêu cầu rút tiền của bạn sẽ hiện ở đây." />}
            columns={[
              {
                title: "Ngày",
                dataIndex: "requestedAt",
                render: (value?: string) => <span className="text-[13px] text-ink-2">{formatDate(value) || "—"}</span>,
              },
              {
                title: "Số tiền",
                dataIndex: "amount",
                render: (value: number) => <span className="font-semibold text-ink tabular-nums">{formatVnd(Number(value))}</span>,
              },
              {
                title: "Tài khoản",
                key: "bank",
                render: (_, row) => (
                  <span className="text-[13px] text-ink-3">
                    {[row.bankInfo?.bankName, row.bankInfo?.accountNumber].filter(Boolean).join(" · ") || "—"}
                  </span>
                ),
              },
              {
                title: "Trạng thái",
                dataIndex: "status",
                render: (status: string) => {
                  const tag = WITHDRAW_STATUS[status] ?? { label: status, color: "default" };
                  return <Tag color={tag.color} className="m-0! rounded-full!">{tag.label}</Tag>;
                },
              },
            ]}
          />
        </div>
      </div>
    </>
  );
}
