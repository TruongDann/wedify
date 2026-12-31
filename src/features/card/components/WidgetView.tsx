"use client";

import React, { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { WidgetElement } from "@/types/editor";
import { submitRsvp } from "@/lib/rsvpStore";
import { PrivacyNote } from "@/features/legal/components/PrivacyNote";
import {
  MAP_FOOTER_HEIGHT,
  RSVP_LAYOUT,
  WEEKDAYS,
  formatMonthTitle,
  getCalendarWeeks,
  getCountdown,
  countdownLook,
  layoutRsvp,
  mapDirectionsUrl,
  mapEmbedUrl,
  pad2,
  parseEventDate,
  widgetFontSize,
  isFramedWidget,
  HEART_PATH,
} from "@/features/card/utils/widgetModel";
import { BRUSH_HEART, calendarLayout, countdownBoxes, markerSize } from "@/features/card/utils/widgetLook";
import { watchSettled } from "@/features/card/utils/reveal";
import { ElementFrame } from "./ElementFrame";
import {
  AlbumView,
  CallView,
  GiftQrView,
  ReminderView,
  SlideshowView,
  YoutubeView,
} from "./WidgetExtraViews";
import EnvelopeView from "./EnvelopeView";
import { onColor } from "@/features/card/utils/widgetTheme";
import { FallingEffectLayer } from "./FallingEffectLayer";
import { particleEffect, widgetParticle } from "@/features/card/utils/particle";

type Props = { element: WidgetElement };

const fontStack = (font: string) => `"${font}", sans-serif`;

const CalendarView: React.FC<Props> = ({ element }) => {
  const date = parseEventDate(element.eventDate);
  const weeks = getCalendarWeeks(date);
  const L = calendarLayout(element, weeks.length);
  const brush = element.dayMarker === "brush";
  const fs = widgetFontSize(element);

  return (
    <div style={{ position: "absolute", inset: 0, padding: L.padding, color: element.color }}>
      {L.header && (
        <>
          <div
            style={{
              height: L.titleHeight,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              ...(element.titleFontFamily
                ? { fontFamily: fontStack(element.titleFontFamily), fontSize: fs * 1.8, fontWeight: 400 }
                : { fontSize: fs * 1.3, fontWeight: 700 }),
            }}
          >
            {formatMonthTitle(date)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", height: L.weekdayHeight }}>
            {WEEKDAYS.map((d) => (
              <div key={d} style={{ display: "flex", alignItems: "center", justifyContent: "center", ...(element.titleFontFamily ? { fontSize: fs * 0.72 } : { fontSize: fs * 0.9, fontWeight: 600, opacity: 0.75 }) }}>
                {d}
              </div>
            ))}
          </div>
        </>
      )}
      {weeks.map((week, wi) => (
        <div key={wi} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", height: L.rowHeight }}>
          {week.map((day, di) => {
            const marked = day === date.getDate();
            const heart = markerSize(element, L.colWidth, L.rowHeight);
            return (
              <div key={di} style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", fontSize: fs }}>
                {marked && (
                  <svg viewBox="0 0 1 1" width={heart} height={heart} style={{ position: "absolute" }} aria-hidden>
                    {brush ? (
                      BRUSH_HEART.map(([d, opacity]) => <path key={d} d={d} fill={element.accentColor} opacity={opacity} />)
                    ) : (
                      <path d={HEART_PATH} fill={element.accentColor} />
                    )}
                  </svg>
                )}
                <span style={{ position: "relative", fontWeight: marked && !brush ? 700 : 400, color: marked ? onColor(element.accentColor) : undefined }}>
                  {day ?? ""}
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const CountdownView: React.FC<Props> = ({ element }) => {
  const target = parseEventDate(element.eventDate);
  // Tính ở client sau khi mount để không lệch giữa server và trình duyệt
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);
  const parts = now ? getCountdown(target, now) : null;

  const look = countdownLook(element);
  const shadow = element.shadow ? "0 3px 10px rgba(0,0,0,0.12)" : undefined;

  return (
    <>
      {countdownBoxes(element).map((box, i, all) => (
        <div key={box.key} style={{ position: "absolute", left: box.x, top: box.y, width: box.width, height: box.height, color: look.ink }}>
          {look.style !== "plain" && (
            <div
              aria-hidden
              style={{
                position: "absolute",
                boxSizing: "border-box",
                background: element.accentColor,
                border: look.border ? `${look.border}px solid ${look.borderColor}` : undefined,
                boxShadow: shadow,
                ...(look.style === "boxes" || box.small
                  ? { inset: 0, borderRadius: element.borderRadius }
                  : {
                      left: (box.width - box.circle) / 2,
                      top: (box.height - box.circle) / 2,
                      width: box.circle,
                      height: box.circle,
                      borderRadius: "50%",
                    }),
              }}
            />
          )}
          {look.style === "plain" && i < all.length - 1 && (
            <div
              aria-hidden
              style={{ position: "absolute", left: box.width + box.gap / 2, top: box.height * 0.22, height: box.height * 0.56, borderLeft: `1px solid ${look.ink}`, opacity: 0.35 }}
            />
          )}
          <span style={{ position: "absolute", left: 0, right: 0, top: box.valueY, height: box.valueSize * 1.15, lineHeight: `${box.valueSize * 1.15}px`, textAlign: "center", fontSize: box.valueSize, fontWeight: box.small ? 400 : 700 }}>
            {parts ? (box.small ? parts[box.key] : pad2(parts[box.key])) : "--"}
          </span>
          <span style={{ position: "absolute", left: 0, right: 0, top: box.labelY, height: box.labelSize * 1.3, lineHeight: `${box.labelSize * 1.3}px`, textAlign: "center", fontSize: box.labelSize, opacity: box.small ? 1 : look.style === "plain" ? 0.75 : 0.9 }}>
            {box.label}
          </span>
        </div>
      ))}
    </>
  );
};

const RsvpView: React.FC<Props> = ({ element }) => {
  const { rsvp } = element;
  const L = RSVP_LAYOUT;
  const { rows } = layoutRsvp(rsvp);
  const [values, setValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const set = (key: string, value: string) => setValues((v) => ({ ...v, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!values.name?.trim() || !values.attend) return;
    setStatus("sending");
    try {
      await submitRsvp({
        name: values.name.trim(),
        attend: values.attend,
        attending: values.attend === rsvp.attendYesText,
        guests: values.guests ? Number(values.guests) : undefined,
        side: values.side,
        message: values.message?.trim() || undefined,
      });
      setStatus("done");
    } catch (error) {
      setStatus("idle");
      window.alert(error instanceof Error ? error.message : "Không thể gửi xác nhận");
    }
  };

  const inputStyle: React.CSSProperties = {
    position: "absolute",
    left: L.padding,
    right: L.padding,
    border: "1px solid #d9d9d9",
    borderRadius: 6,
    padding: "6px 10px",
    fontSize: L.fontSize,
    fontFamily: "inherit",
    color: "inherit",
    background: "#ffffff",
    resize: "none",
  };

  if (status === "done") {
    return (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: L.padding, textAlign: "center", fontSize: L.titleSize }}>
        {rsvp.thankYouText}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ position: "absolute", inset: 0 }}>
      {rows.map((row, i) => {
        switch (row.kind) {
          case "title":
            return (
              <div key={i} style={{ position: "absolute", left: L.padding, right: L.padding, top: row.y, height: row.height, display: "flex", alignItems: "center", justifyContent: "center", fontSize: L.titleSize, fontWeight: 700 }}>
                {rsvp.title}
              </div>
            );
          case "label":
            return (
              <div key={i} style={{ position: "absolute", left: L.padding, right: L.padding, top: row.y, height: row.height, fontSize: L.labelSize, fontWeight: 600 }}>
                {row.text}
              </div>
            );
          case "input": {
            const { field } = row;
            const common = {
              value: values[field.key] ?? "",
              style: { ...inputStyle, top: row.y, height: row.height },
              "aria-label": field.label,
            };
            if (field.kind === "number")
              return <input key={i} type="number" min={1} max={20} {...common} onChange={(e) => set(field.key, e.target.value)} />;
            if (field.kind === "text" && field.multiline)
              return <textarea key={i} {...common} onChange={(e) => set(field.key, e.target.value)} />;
            return <input key={i} type="text" required {...common} onChange={(e) => set(field.key, e.target.value)} />;
          }
          case "option":
            return (
              <label key={i} style={{ position: "absolute", left: L.padding, right: L.padding, top: row.y, height: row.height, display: "flex", alignItems: "center", gap: 8, fontSize: L.fontSize, cursor: "pointer" }}>
                <input
                  type="radio"
                  name={`${element.id}-${row.field.key}`}
                  value={row.option}
                  required={row.field.key === "attend"}
                  checked={values[row.field.key] === row.option}
                  onChange={() => set(row.field.key, row.option)}
                  style={{ accentColor: rsvp.buttonColor, margin: 0, width: 14, height: 14 }}
                />
                {row.option}
              </label>
            );
          case "button":
            return (
              <React.Fragment key={i}>
                <button
                  type="submit"
                  disabled={status === "sending"}
                  style={{ position: "absolute", left: L.padding, right: L.padding, top: row.y, height: row.height, border: 0, borderRadius: 6, background: rsvp.buttonColor, color: rsvp.buttonTextColor, fontSize: 14, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}
                >
                  {status === "sending" ? "Đang gửi…" : rsvp.submitText}
                </button>
                {/* Nằm gọn trong lề dưới của form nên không đổi bố cục thiệp đã lưu */}
                <PrivacyNote style={{ position: "absolute", left: 0, right: 0, top: row.y + row.height, height: L.padding, lineHeight: `${L.padding}px`, fontSize: 10.5, textAlign: "center", whiteSpace: "nowrap", opacity: 0.75 }}>
                  Gửi tới chủ thiệp, được xử lý theo
                </PrivacyNote>
              </React.Fragment>
            );
        }
      })}
    </form>
  );
};

const MapView: React.FC<Props> = ({ element }) => {
  const { map } = element;
  // Bản đồ Google rất nặng: chỉ tải khi khách dừng lại xem, để lướt ngang qua không bị giật
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => (ref.current ? watchSettled(ref.current, () => setReady(true)) : undefined), []);
  return (
    <>
      <div
        ref={ref}
        style={{ position: "absolute", left: 0, top: 0, width: "100%", height: `calc(100% - ${MAP_FOOTER_HEIGHT}px)`, display: "flex", alignItems: "center", justifyContent: "center", background: "#e8eaed" }}
      >
        <MapPin size={36} color="#9aa0a6" aria-hidden />
        {ready && (
          <iframe
            title={map.placeName || "Bản đồ"}
            src={mapEmbedUrl(map.address)}
            referrerPolicy="no-referrer-when-downgrade"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
          />
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: MAP_FOOTER_HEIGHT, display: "flex", alignItems: "center", gap: 10, padding: "0 12px", background: "#ffffff" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{map.placeName}</div>
          <div style={{ fontSize: 12, opacity: 0.7, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{map.address}</div>
        </div>
        <a
          href={mapDirectionsUrl(map.address)}
          target="_blank"
          rel="noopener noreferrer"
          style={{ flexShrink: 0, padding: "8px 14px", borderRadius: 6, background: element.accentColor, color: onColor(element.accentColor), fontSize: 13, fontWeight: 600, textDecoration: "none" }}
        >
          {map.buttonText}
        </a>
      </div>
    </>
  );
};

/** Hiển thị tiện ích bằng HTML — tương ứng features/editor/elements/WidgetElement.tsx. */
const WidgetView: React.FC<Props> = ({ element }) => {
  const { width, height } = element.size;
  const framed = isFramedWidget(element);
  const body = {
    calendar: <CalendarView element={element} />,
    countdown: <CountdownView element={element} />,
    rsvp: <RsvpView element={element} />,
    map: <MapView element={element} />,
    call: <CallView element={element} />,
    reminder: <ReminderView element={element} />,
    youtube: <YoutubeView element={element} />,
    slideshow: <SlideshowView element={element} />,
    album: <AlbumView element={element} />,
    giftQr: <GiftQrView element={element} />,
    envelope: <EnvelopeView element={element} />,
    particle: (
      <FallingEffectLayer
        effect={particleEffect(widgetParticle(element))}
        direction={widgetParticle(element).direction}
        contained
      />
    ),
  }[element.widget];

  return (
    <ElementFrame element={element} width={width} height={height}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          // Danh sách chọn lịch của "Lời nhắc" cần tràn ra ngoài nút
          // Phong bì: nắp lật 3D nhô ra ngoài khung trong lúc mở
          overflow: element.widget === "reminder" || element.widget === "envelope" ? "visible" : "hidden",
          pointerEvents: element.widget === "particle" ? "none" : undefined,
          borderRadius: framed ? element.borderRadius : undefined,
          background: framed ? element.backgroundColor : undefined,
          boxShadow:
            framed && element.shadow && element.backgroundColor !== "transparent"
              ? "0 6px 18px rgba(0,0,0,0.14)"
              : element.widget === "rsvp" && element.shadow !== false
                ? "0 2px 10px rgba(0,0,0,0.1)"
                : undefined,
          color: element.color,
          fontFamily: fontStack(element.fontFamily),
        }}
      >
        {body}
        {/* Viền vẽ đè lên nội dung, phía trong khung — giống canvas */}
        {framed && (element.borderWidth ?? 0) > 0 && (
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: element.borderRadius,
              border: `${element.borderWidth}px solid ${element.borderColor || element.accentColor}`,
              pointerEvents: "none",
            }}
          />
        )}
      </div>
    </ElementFrame>
  );
};

export default WidgetView;
