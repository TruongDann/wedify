"use client";

import React from "react";
import { Table, type TableProps } from "antd";

interface DataTableProps<T> extends Omit<TableProps<T>, "size" | "summary"> {
  /** Dòng tổng phía trên bảng ("12 lời chúc") */
  total?: React.ReactNode;
  empty?: React.ReactNode;
}

/** Bảng antd bọc trong thẻ, đầu bảng nền nhạt. */
export function DataTable<T extends object>({ total, empty, className = "", ...props }: DataTableProps<T>) {
  return (
    <>
      {total && <div className="mb-2.5 text-[13px] text-ink-3">{total}</div>}
      <div className={`dashboard-table overflow-hidden rounded-2xl border border-line bg-white ${className}`}>
        <Table<T>
          size="middle"
          pagination={{ pageSize: 20, hideOnSinglePage: true, showSizeChanger: false }}
          scroll={{ x: "max-content" }}
          locale={{ emptyText: empty }}
          {...props}
        />
      </div>
    </>
  );
}
