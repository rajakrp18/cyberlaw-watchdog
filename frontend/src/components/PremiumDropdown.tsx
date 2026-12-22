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
        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer select-none ${
          fullWidth ? "w-full" : "min-w-[148px]"
        } ${
          open
            ? "bg-white dark:bg-[#131C33] border-cyan-500/70 ring-2 ring-cyan-500/20 text-slate-900 dark:text-white shadow-sm"
            : isFiltered
            ? "bg-blue-50/80 dark:bg-cyan-950/40 border-blue-300 dark:border-cyan-500/40 text-blue-900 dark:text-cyan-200 hover:border-blue-400 dark:hover:border-cyan-400/60"
            : "bg-slate-50/90 dark:bg-[#0B1120] border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#11192E] hover:border-slate-300 dark:hover:border-slate-700"
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          {icon && <span className="shrink-0 opacity-80">{icon}</span>}
          {prefixLabel && (
            <span className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500 font-bold">
              {prefixLabel}
            </span>
          )}
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
            open ? "rotate-180 text-cyan-600 dark:text-cyan-400" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute ${
            align === "right" ? "right-0" : "left-0"
          } top-full mt-2 z-50 ${
            fullWidth ? "w-full" : "min-w-[248px]"
          } rounded-xl border border-slate-200/95 dark:border-slate-700/80 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-xl shadow-2xl shadow-slate-900/15 dark:shadow-black/60 p-1.5 animate-in fade-in zoom-in-95 duration-150`}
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
