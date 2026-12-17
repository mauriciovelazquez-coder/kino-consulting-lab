import React, { useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import {
  BIBLIOGRAPHIC_REFERENCES,
  DIDACTIC_METHODOLOGY_NOTE,
  GLOSSARY_ENTRIES,
} from '../../config/glossary';

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        item.consultingNote.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Glosario metodológico de consultoría"
      className="fixed inset-0 z-50 flex justify-end bg-[#152B47]/40 backdrop-blur-[1px]"
    >
      <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl border-l border-[#E2E8F0]">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4 bg-[#152B47] text-white">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#259D9B]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-white">Ayuda Metodológica y Glosario</h2>
              <p className="text-xs text-[#DCEAF5]">
                Conceptos clave para el diagnóstico de competitividad
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar glosario"
            className="rounded-md p-1.5 text-[#DCEAF5] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar concepto (ej. productividad, síntoma, ROI)..."
              className="input-field pl-9 text-sm"
              aria-label="Buscar concepto en el glosario"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div className="rounded-lg border border-[#28649B]/25 bg-[#DCEAF5]/40 p-3.5 text-xs text-[#152B47] leading-relaxed">
            {DIDACTIC_METHODOLOGY_NOTE}
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-[#64748B] py-8 text-center">
              No se encontraron conceptos que coincidan con "{query}".
            </p>
          ) : (
            <dl className="space-y-3">
              {filtered.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-lg border border-[#E2E8F0] bg-white p-4 space-y-1.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="font-display text-base font-bold text-[#152B47]">
                      {entry.term}
                    </dt>
                    <span className="text-[11px] font-medium text-[#28649B]">
                      {entry.sourceRef}
                    </span>
                  </div>
                  <dd className="text-sm text-[#172B4D] leading-relaxed">{entry.definition}</dd>
                  <dd className="text-xs text-[#64748B] border-t border-[#F1F5F9] pt-1.5">
                    <span className="font-semibold text-[#152B47]">Aplicación en consultoría: </span>
                    {entry.consultingNote}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <div className="border-t border-[#E2E8F0] pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-2">
              Referencias bibliográficas verificables
            </h3>
            <ul className="space-y-1.5 text-xs text-[#64748B] leading-relaxed">
              {BIBLIOGRAPHIC_REFERENCES.map((ref) => (
                <li key={ref.id}>{ref.citation}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
