"use client";

import React from "react";
import { Disc3, Headphones, Music, Music2, Music3, Music4 } from "lucide-react";

/** Icon nút nhạc chủ thiệp chọn trong editor (backgroundMusic.icon). */
export const MUSIC_ICONS: Record<string, React.ComponentType<{ size?: number; color?: string; className?: string }>> = {
  music: Music,
  disc: Disc3,
  music2: Music2,
  music3: Music3,
  music4: Music4,
  headphones: Headphones,
};

interface MusicDiscProps {
  iconType?: string;
  iconColor?: string;
  playing: boolean;
  size?: number;
  onClick?: () => void;
  className?: string;
}

/** Nút nhạc tròn xoay khi đang phát – giống icon nhạc trên canvas editor. */
export const MusicDisc: React.FC<MusicDiscProps> = ({ iconType, iconColor = "#000000", playing, size = 36, onClick, className }) => {
  const Icon = MUSIC_ICONS[iconType || "music"] || Music;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}
      aria-pressed={playing}
      className={`flex shrink-0 items-center justify-center rounded-full ${className ?? ""}`}
      style={{
        width: size,
        height: size,
        backgroundColor: iconColor,
        boxShadow: "inset 0 0 0 2px rgba(255, 255, 255, 0.5), 0 2px 6px rgba(0, 0, 0, 0.18)",
        animation: playing ? "wedifyMusicSpin 2s linear infinite" : "none",
        opacity: playing ? 1 : 0.8,
      }}
    >
      <style>{`@keyframes wedifyMusicSpin { to { transform: rotate(360deg); } }`}</style>
      <Icon size={Math.round(size / 2)} color={iconColor.toLowerCase() === "#ffffff" ? "#000000" : "#ffffff"} />
    </button>
  );
};
