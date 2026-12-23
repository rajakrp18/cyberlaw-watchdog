"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

export interface DropdownOption {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  badgeClass?: string;
}

interface PremiumDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  icon?: React.ReactNode;
  prefixLabel?: string;
  align?: "left" | "right";
  fullWidth?: boolean;
  className?: string;
}

export function PremiumDropdown({
  value,
  onChange,
  options,
  icon,
  prefixLabel,
  align = "left",
  fullWidth = false,
  className = "",
}: PremiumDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) || options[0];
  const isFiltered = value !== "ALL" && options[0]?.value === "ALL";

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative ${fullWidth ? "w-full" : "inline-block"} ${className}`}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex items-center justify-between gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer select-none active:scale-[0.98] ${
          fullWidth ? "w-full rounded-2xl" : "min-w-[148px]"
        } ${
          open
            ? "ios-glass-pill ring-2 ring-blue-500/35 dark:ring-cyan-400/40 text-slate-900 dark:text-white shadow-md"
            : isFiltered
            ? "bg-blue-500/15 dark:bg-cyan-400/15 backdrop-blur-xl border border-blue-400/50 dark:border-cyan-400/40 text-blue-900 dark:text-cyan-200 hover:bg-blue-500/20 shadow-xs"
            : "ios-glass-pill text-slate-700 dark:text-slate-100 hover:brightness-105"
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          {icon && <span className="shrink-0 opacity-85">{icon}</span>}
          {prefixLabel && (
            <span className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-400 font-bold">
              {prefixLabel}
            </span>
          )}
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-400 transition-transform duration-200 ${
            open ? "rotate-180 text-blue-600 dark:text-cyan-400" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute ${
            align === "right" ? "right-0" : "left-0"
          } top-full mt-2 z-50 ${
            fullWidth ? "w-full" : "min-w-[254px]"
          } rounded-2xl ios-glass-floating p-1.5 animate-in fade-in zoom-in-95 duration-150`}
        >
          <div className="max-h-64 overflow-y-auto space-y-0.5">
            {options.map((opt) => {
              const active = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                    active
                      ? "bg-blue-50/90 dark:bg-cyan-500/15 text-blue-800 dark:text-cyan-200 font-bold"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-100/90 dark:hover:bg-slate-800/80 font-medium"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {opt.badge && (
                        <span
                          className={`text-[9px] font-black px-1.5 py-0.5 rounded border shrink-0 ${
                            opt.badgeClass ||
                            "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          {opt.badge}
                        </span>
                      )}
                      <span className="truncate">{opt.label}</span>
                    </div>
                    {opt.sublabel && (
                      <p className="text-[10px] text-slate-400 dark:text-slate-400 truncate mt-0.5">
                        {opt.sublabel}
                      </p>
                    )}
                  </div>
                  {active && (
                    <Check className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
