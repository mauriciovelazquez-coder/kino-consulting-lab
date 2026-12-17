import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Lightbulb } from 'lucide-react';

interface CollapsibleExampleProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export const CollapsibleExample: React.FC<CollapsibleExampleProps> = ({
  title,
  children,
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#152B47] hover:bg-[#EFF4F9] transition-colors rounded-lg"
      >
        <span className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
          <span>{title}</span>
          <span className="ml-1 rounded bg-[#DCEAF5] px-2 py-0.5 text-xs font-medium text-[#152B47]">
            Ejemplo ficticio
          </span>
        </span>
        {open ? (
          <ChevronDown className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
        )}
      </button>
      {open && (
        <div className="border-t border-[#E2E8F0] px-4 py-3 text-sm text-[#172B4D] leading-relaxed">
          {children}
        </div>
      )}
    </div>
  );
};
