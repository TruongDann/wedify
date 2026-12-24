"use client";

import React from "react";
import { Tooltip } from "antd";
import { formatVnd } from "@/features/dashboard/api";

export interface RevenueDay {
  /** YYYY-MM-DD, giờ Việt Nam */
  date: string;
  plans: number;
  addons: number;
  hearts: number;
}

const total = (day: RevenueDay) => day.plans + day.addons + day.hearts;
const shortDate = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

/** Mốc tròn phía trên giá trị lớn nhất: 1, 2, 5 × 10^n */
const niceMax = (value: number) => {
  if (value <= 0) return 0;
  const base = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 5, 10].map((step) => step * base).find((step) => step >= value) ?? value;
};

const compactVnd = (value: number) =>
  value >= 1_000_000
    ? `${(value / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}tr`
    : value >= 1000
      ? `${(value / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}k`
      : String(value);

/** Doanh thu theo ngày: một cột mỗi ngày, rê chuột (hoặc Tab) xem chi tiết từng nguồn; có bảng cho trình đọc màn hình. */
export const RevenueChart: React.FC<{ series: RevenueDay[] }> = ({ series }) => {
  const max = niceMax(Math.max(...series.map(total)));
  // Khoảng 5 nhãn ngày, luôn có nhãn của hôm nay
  const step = Math.max(1, Math.ceil(series.length / 5));

  return (
    <div>
      <div className="flex gap-2.5">
        <div aria-hidden className="flex h-44 w-9 shrink-0 flex-col justify-between text-right text-[11px] leading-none text-ink-4 tabular-nums">
          <span>{compactVnd(max)}</span>
          <span>{max ? compactVnd(max / 2) : ""}</span>
          <span>0</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative h-44 border-b border-line">
            <div aria-hidden className="absolute inset-x-0 top-0 border-t border-line-subtle" />
            <div aria-hidden className="absolute inset-x-0 top-1/2 border-t border-line-subtle" />
            <div aria-hidden className="relative flex h-full items-end">
              {series.map((day) => {
                const value = total(day);
                return (
                  <Tooltip
                    key={day.date}
                    title={
                      <span className="block text-[13px] leading-5">
                        <span className="block font-semibold">
                          {shortDate(day.date)}: {formatVnd(value)}
                        </span>
                        {value > 0 && (
                          <>
                            <span className="block">Gói: {formatVnd(day.plans)}</span>
                            <span className="block">Mua thêm: {formatVnd(day.addons)}</span>
                            <span className="block">Nạp tim: {formatVnd(day.hearts)}</span>
                          </>
                        )}
                      </span>
                    }
                  >
                    <div className="group flex h-full min-w-0 flex-1 items-end justify-center px-px">
                      <div
                        className="w-full max-w-6 rounded-t bg-primary transition-colors group-hover:bg-primary-dark"
                        style={{ height: max ? `${(value / max) * 100}%` : 0, minHeight: value > 0 ? 2 : 0 }}
                      />
                    </div>
                  </Tooltip>
                );
              })}
            </div>
          </div>
          <div aria-hidden className="relative mt-1.5 h-4 text-[11px] text-ink-4 tabular-nums">
            {series.map((day, i) =>
              (series.length - 1 - i) % step === 0 ? (
                <span
                  key={day.date}
                  className={`absolute whitespace-nowrap ${i === series.length - 1 ? "right-0" : "-translate-x-1/2"}`}
                  style={i === series.length - 1 ? undefined : { left: `${((i + 0.5) / series.length) * 100}%` }}
                >
                  {shortDate(day.date)}
                </span>
              ) : null,
            )}
          </div>
        </div>
      </div>
      <table className="sr-only">
        <caption>Doanh thu theo ngày</caption>
        <thead>
          <tr>
            <th>Ngày</th>
            <th>Gói</th>
            <th>Mua thêm</th>
            <th>Nạp tim</th>
          </tr>
        </thead>
        <tbody>
          {series.map((day) => (
            <tr key={day.date}>
              <td>{shortDate(day.date)}</td>
              <td>{formatVnd(day.plans)}</td>
              <td>{formatVnd(day.addons)}</td>
              <td>{formatVnd(day.hearts)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
