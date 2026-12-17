import React, { useMemo, useState } from 'react';
import { BookOpen, HelpCircle, Search } from 'lucide-react';
import {
  BIBLIOGRAPHIC_REFERENCES,
  DIDACTIC_METHODOLOGY_NOTE,
  GLOSSARY_ENTRIES,
} from '../config/glossary';
import { COURSE_CONFIG } from '../config/course';

export const HelpPage: React.FC = () => {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (e) =>
        e.term.toLowerCase().includes(q) ||
        e.definition.toLowerCase().includes(q) ||
        e.consultingNote.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-[#152B47] flex items-center gap-2.5">
          <HelpCircle className="h-6 w-6 text-[#28649B]" aria-hidden="true" />
          Ayuda Metodológica y Glosario
        </h1>
        <p className="text-sm text-[#64748B]">
          Referencia conceptual para {COURSE_CONFIG.courseName} — {COURSE_CONFIG.institution}.
        </p>
      </header>

      <section className="rounded-xl border border-[#28649B]/30 bg-[#DCEAF5]/40 p-5 text-sm text-[#152B47] leading-relaxed">
        <p className="font-bold mb-1">Claridad metodológica sobre instrumentos didácticos</p>
        <p>{DIDACTIC_METHODOLOGY_NOTE}</p>
      </section>

      <section className="executive-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-xl font-bold text-[#152B47] flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#28649B]" aria-hidden="true" />
            Glosario de Consultoría Organizacional ({GLOSSARY_ENTRIES.length} conceptos)
          </h2>
          <div className="relative w-full sm:w-80">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar términos..."
              className="input-field pl-9 text-sm"
              aria-label="Filtrar términos del glosario"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((entry) => (
            <article
              key={entry.id}
              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/60 p-4 space-y-2"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-bold text-[#152B47]">{entry.term}</h3>
                <span className="text-[11px] font-semibold text-[#28649B] shrink-0">
                  {entry.sourceRef}
                </span>
              </div>
              <p className="text-sm text-[#172B4D] leading-relaxed">{entry.definition}</p>
              <p className="text-xs text-[#64748B] border-t border-[#E2E8F0] pt-2">
                <strong className="text-[#152B47]">Uso en laboratorio:</strong> {entry.consultingNote}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="executive-card p-6 space-y-3">
        <h2 className="text-xl font-bold text-[#152B47]">Referencias bibliográficas verificables</h2>
        <ul className="space-y-2 text-sm text-[#172B4D] leading-relaxed">
          {BIBLIOGRAPHIC_REFERENCES.map((ref) => (
            <li key={ref.id} className="border-b border-[#F1F5F9] pb-2 last:border-b-0">
              <p>{ref.citation}</p>
              <p className="text-xs text-[#64748B]">Tema: {ref.topic}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
