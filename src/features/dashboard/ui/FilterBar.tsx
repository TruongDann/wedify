import React from "react";

export interface FilterField {
  label: string;
  control: React.ReactNode;
  /** Chiếm 2 cột (ô tìm kiếm) */
  wide?: boolean;
}

/** Thẻ chứa lưới ô lọc (nhãn trên, ô nhập dưới) và hàng chip lọc nhanh tuỳ chọn. */
export const FilterBar: React.FC<{ fields: FilterField[]; chips?: React.ReactNode }> = ({ fields, chips }) => (
  <div className="mb-6 rounded-2xl border border-line bg-white px-5 py-4.5">
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {fields.map((field) => (
        <div key={field.label} className={`min-w-0 ${field.wide ? "sm:col-span-2" : ""}`}>
          <div className="mb-1.5 text-[13px] font-medium leading-5 text-ink-2">{field.label}</div>
          {field.control}
        </div>
      ))}
    </div>
    {chips && <div className="mt-4">{chips}</div>}
  </div>
);
