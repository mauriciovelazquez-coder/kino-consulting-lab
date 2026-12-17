import React from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { RuleFeedbackItem } from '../../domain/feedback';

interface RuleFeedbackBoxProps {
  items: RuleFeedbackItem[];
}

export const RuleFeedbackBox: React.FC<RuleFeedbackBoxProps> = ({ items }) => {
  if (items.length === 0) return null;

  return (
    <section aria-label="Retroalimentación metodológica automática" className="space-y-2.5">
      <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
        Retroalimentación automática basada en reglas
      </h3>
      <div className="space-y-2">
        {items.map((item, idx) => {
          const styles =
            item.level === 'success'
              ? {
                  border: 'border-[#16835F]/30',
                  bg: 'bg-[#16835F]/5',
                  iconColor: 'text-[#16835F]',
                  Icon: CheckCircle2,
                }
              : item.level === 'warning'
                ? {
                    border: 'border-[#D97706]/40',
                    bg: 'bg-[#D97706]/5',
                    iconColor: 'text-[#D97706]',
                    Icon: AlertTriangle,
                  }
                : {
                    border: 'border-[#28649B]/30',
                    bg: 'bg-[#DCEAF5]/40',
                    iconColor: 'text-[#28649B]',
                    Icon: Info,
                  };

          const IconComp = styles.Icon;
          return (
            <div
              key={`${item.title}-${idx}`}
              className={`flex items-start gap-3 rounded-lg border ${styles.border} ${styles.bg} px-4 py-3`}
            >
              <IconComp className={`mt-0.5 h-4 w-4 shrink-0 ${styles.iconColor}`} aria-hidden="true" />
              <div className="text-sm leading-relaxed">
                <p className="font-semibold text-[#152B47]">{item.title}</p>
                <p className="text-[#172B4D]/90">{item.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
