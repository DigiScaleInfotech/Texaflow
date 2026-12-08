"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

interface SharkItem {
  id: number;
  baseX: number;
  yOffset: number;
  scale: number;
  flip: boolean;
  speed: number;
}

const INITIAL_SHARKS: SharkItem[] = [
  { id: 1, baseX: 16, yOffset: 118, scale: 0.9, flip: false, speed: 6 },
  { id: 2, baseX: 30, yOffset: 148, scale: 1.15, flip: false, speed: 5 },
  { id: 3, baseX: 69, yOffset: 128, scale: 0.95, flip: true, speed: 5.5 },
  { id: 4, baseX: 82, yOffset: 158, scale: 1.2, flip: true, speed: 4.8 },
];

export default function InteractiveNotFound() {
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const [shooedSharks, setShooedSharks] = useState<number[]>([]);
  const [boatBoost, setBoatBoost] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerOffset({ x: nx * 26, y: ny * 14 });
  };

  const handleShooShark = (id: number) => {
    if (shooedSharks.includes(id)) return;
    setShooedSharks((prev) => [...prev, id]);
    setTimeout(() => {
      setShooedSharks((prev) => prev.filter((item) => item !== id));
    }, 3200);
  };

  const handleBoatClick = () => {
    setBoatBoost(true);
    setTimeout(() => setBoatBoost(false), 900);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="h-screen min-h-[640px] flex flex-col justify-between overflow-hidden bg-gradient-to-b from-white via-[#f8fcff] to-[#bfe7fa] font-jakarta text-slate-900 select-none relative"
    >
      {/* Centered Error Heading */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-5 pt-6 text-center">
        <motion.h1
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-6xl sm:text-7xl lg:text-[88px] font-extrabold text-[#3c3f44] tracking-tight leading-none"
        >
          Oops!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="mt-3 text-base sm:text-[19px] font-medium text-[#d4605c]"
        >
          Error 404 - Page Not Found
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-2.5 text-sm sm:text-[15.5px] text-slate-600 max-w-md leading-relaxed"
        >
          The page you requested could not be found.
          <br />
          We&apos;re working on it :)
        </motion.p>
      </main>

      {/* ==================== INTERACTIVE OCEAN SCENE ==================== */}
      <div className="relative h-[50vh] min-h-[340px] max-h-[470px] w-full overflow-hidden">
        {/* Soft Drifting Clouds */}
        <motion.div
          animate={{ x: [0, 36, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          style={{
            transform: `translate3d(${pointerOffset.x * -0.45}px, 0, 0)`,
          }}
          className="absolute top-3 left-[12%] opacity-75 pointer-events-none"
        >
          <svg width="96" height="38" viewBox="0 0 92 36" fill="none">
            <path
              d="M22 30H74C81.5 30 87 24.5 87 17.5C87 10.8 81.8 5.5 75.2 5.1C72.4 2 68.3 0 63.7 0C55.9 0 49.4 5.7 48.2 13.1C46.5 12.1 44.5 11.5 42.3 11.5C36.4 11.5 31.6 15.9 30.8 21.6C29.4 20.9 27.8 20.5 26 20.5C19.9 20.5 15 24.7 15 29.8C15 30 22 30 22 30Z"
              fill="#E6F4FC"
            />
          </svg>
        </motion.div>

        <motion.div
          animate={{ x: [0, -30, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          style={{
            transform: `translate3d(${pointerOffset.x * -0.35}px, 0, 0)`,
          }}
          className="absolute top-8 right-[14%] opacity-75 pointer-events-none"
        >
          <svg width="82" height="32" viewBox="0 0 92 36" fill="none">
            <path
              d="M22 30H74C81.5 30 87 24.5 87 17.5C87 10.8 81.8 5.5 75.2 5.1C72.4 2 68.3 0 63.7 0C55.9 0 49.4 5.7 48.2 13.1C46.5 12.1 44.5 11.5 42.3 11.5C36.4 11.5 31.6 15.9 30.8 21.6C29.4 20.9 27.8 20.5 26 20.5C19.9 20.5 15 24.7 15 29.8C15 30 22 30 22 30Z"
              fill="#E6F4FC"
            />
          </svg>
        </motion.div>

        {/* Back Ocean Wave Layer */}
        <motion.div
          animate={{ x: ["-2%", "2%", "-2%"] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-x-[-6%] bottom-0 h-[285px] sm:h-[330px] pointer-events-none"
        >
          <svg
            viewBox="0 0 1440 360"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <path
              d="M0,48 C180,14 360,76 540,48 C720,20 900,76 1080,48 C1260,20 1360,58 1440,44 L1440,360 L0,360 Z"
              fill="url(#oceanBack)"
            />
            <defs>
              <linearGradient id="oceanBack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ccebfb" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#9edaf5" stopOpacity="1" />
                <stop offset="100%" stopColor="#65bbe7" stopOpacity="1" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>

        {/* Center Interactive Sailor + Clean Wooden Boat */}
        <motion.div
          onClick={handleBoatClick}
          animate={
            boatBoost
              ? { y: [-4, -24, 0], rotate: [0, -8, 8, 0] }
              : { y: [0, -9, 0], rotate: [-2.2, 2.2, -2.2] }
          }
          transition={
            boatBoost
              ? { duration: 0.75, ease: "easeOut" }
              : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
          }
          style={{
            x: pointerOffset.x * 0.65,
          }}
          className="absolute left-1/2 -translate-x-1/2 bottom-[165px] sm:bottom-[198px] z-20 cursor-pointer group"
        >
          {/* Water Splash Rings Around Boat */}
          <motion.div
            animate={{ scale: [0.95, 1.08, 0.95], opacity: [0.5, 0.85, 0.5] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-[210px] h-[26px] rounded-full bg-sky-100/80 blur-[2px]"
          />

          <svg
            width="205"
            height="162"
            viewBox="0 0 175 138"
            fill="none"
            className="drop-shadow-md transition-transform group-hover:scale-105"
          >
            {/* Flag Pole + Blue Pennant */}
            <line
              x1="138"
              y1="82"
              x2="138"
              y2="34"
              stroke="#78350F"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <motion.path
              d="M138 36 L165 44 L138 52 Z"
              fill="#2563EB"
              animate={{ skewY: [0, 5, -3, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Character Torso */}
            <path
              d="M62 84 C62 66 72 58 88 58 C104 58 114 66 114 84 Z"
              fill="#14B8A6"
            />
            {/* Raised Arms */}
            <path
              d="M67 68 C58 56 54 45 58 38"
              stroke="#FDBA74"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M109 68 C118 56 121 45 117 38"
              stroke="#FDBA74"
              strokeWidth="8"
              strokeLinecap="round"
            />

            {/* Head */}
            <circle cx="88" cy="40" r="21" fill="#FED7AA" />
            <circle cx="74" cy="43" r="3.5" fill="#FB7185" opacity="0.45" />
            <circle cx="102" cy="43" r="3.5" fill="#FB7185" opacity="0.45" />
            <circle cx="80" cy="36" r="2.3" fill="#1E293B" />
            <circle cx="96" cy="36" r="2.3" fill="#1E293B" />
            <ellipse cx="88" cy="47" rx="7" ry="4.5" fill="#7F1D1D" />
            <path
              d="M84 49 C86 47 90 47 92 49"
              stroke="#FB7185"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M78 21 C83 14 94 14 99 21"
              stroke="#78350F"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Clean Wooden Boat Hull */}
            <path
              d="M20 82 Q87.5 96 155 82 L134 114 Q87.5 123 41 114 Z"
              fill="#D97706"
              stroke="#92400E"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M32 95 Q87.5 106 143 95"
              stroke="#B45309"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M40 105 Q87.5 114 135 105"
              stroke="#92400E"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M20 82 Q87.5 93 155 82"
              stroke="#F59E0B"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>

        {/* Interactive Swimming Shark Fins */}
        {INITIAL_SHARKS.map((shark) => {
          const isShooed = shooedSharks.includes(shark.id);
          return (
            <motion.button
              key={shark.id}
              type="button"
              onClick={() => handleShooShark(shark.id)}
              aria-label="Interactive shark fin"
              animate={{
                x: shark.flip ? [0, -20, 0] : [0, 20, 0],
                y: isShooed ? 56 : [0, -4, 0],
                opacity: isShooed ? 0 : 1,
                scale: isShooed ? 0.5 : shark.scale,
              }}
              transition={{
                x: { duration: shark.speed, repeat: Infinity, ease: "easeInOut" },
                y: isShooed
                  ? { duration: 0.45 }
                  : { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
                opacity: { duration: 0.35 },
              }}
              style={{
                left: `${shark.baseX}%`,
                bottom: `${shark.yOffset}px`,
              }}
              className="absolute z-30 cursor-pointer hover:scale-110 transition-transform focus:outline-none"
            >
              <svg
                width="58"
                height="48"
                viewBox="0 0 54 44"
                fill="none"
                className={shark.flip ? "-scale-x-100" : ""}
              >
                <path
                  d="M12 36 C17 20 26 9 37 4 C33 17 34 28 42 36 Z"
                  fill="#475569"
                  stroke="#334155"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M16 34 C20 21 27 12 34 7"
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <ellipse
                  cx="27"
                  cy="38"
                  rx="20"
                  ry="3.5"
                  fill="#E0F2FE"
                  opacity="0.85"
                />
              </svg>
            </motion.button>
          );
        })}

        {/* Front Foreground Wave */}
        <motion.div
          animate={{ x: ["2%", "-2%", "2%"] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-x-[-6%] bottom-0 h-[155px] sm:h-[185px] z-[25] pointer-events-none"
        >
          <svg
            viewBox="0 0 1440 195"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <path
              d="M0,36 C240,68 480,10 720,38 C960,64 1200,14 1440,42 L1440,195 L0,195 Z"
              fill="url(#oceanFront)"
            />
            <defs>
              <linearGradient id="oceanFront" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#99d7f5" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#56b2e3" stopOpacity="0.95" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
