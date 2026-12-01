"use client";

import React from "react";

/** Tab gạch chân cho trang có nhiều phần (cùng kiểu `PanelTabs` của editor). */
export function PageTabs<K extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { key: K; label: string }[];
  active: K;
  onChange: (key: K) => void;
}) {
  return (
    <div role="tablist" className="mb-6 flex gap-1 overflow-x-auto border-b border-line scrollbar-hide">
      {tabs.map((tab) => {
        const isActive = active === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.key)}
            className={`relative h-11 whitespace-nowrap px-3.5 text-[14.5px] transition-colors ${
              isActive ? "font-semibold text-ink" : "font-medium text-ink-3 hover:text-ink"
            }`}
          >
            {tab.label}
            {isActive && <span className="absolute right-2.5 -bottom-px left-2.5 h-0.5 bg-primary" />}
          </button>
        );
      })}
    </div>
  );
}
