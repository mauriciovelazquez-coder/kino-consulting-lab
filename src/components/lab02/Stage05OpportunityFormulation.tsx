import React from 'react';
import { Wand2 } from 'lucide-react';
import {
  buildPrefilledOpportunityStatement,
  getLab02FromDossier,
  getLab02Stage05Feedback,
} from '../../domain/lab02';
import { useDossier } from '../../db/DossierContext';
import type { Lab02Data } from '../../types/dossier';
import { CollapsibleExample } from '../common/CollapsibleExample';
import { RuleFeedbackBox } from '../common/RuleFeedbackBox';

export const Stage05OpportunityFormulation: React.FC = () => {
  const { dossier, updateLab02 } = useDossier();
  const lab02 = getLab02FromDossier(dossier);
  const s5 = lab02.stage05;
  const feedback = getLab02Stage05Feedback(lab02);

  const updateStage05 = (patch: Partial<Lab02Data['stage05']>) => {
    updateLab02((prev) => ({
      ...prev,
      stage05: {
        ...prev.stage05,
        ...patch,
      },
    }));
  };

  const handlePrefill = () => {
    const template = buildPrefilledOpportunityStatement(lab02);
    updateStage05({ executiveOpportunityStatement: template });
  };

  return (
    <div className="space-y-6">
      <section className="executive-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E2E8F0] pb-3">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#152B47]">
              Declaración ejecutiva de la oportunidad de consultoría (5 min)
            </h2>
            <p className="text-xs text-[#64748B]">
              Redacta tu propuesta preliminar en lenguaje comercial orientado al valor para el cliente
              y la empresa. Este texto alimentará directamente tu <strong>Entregable 1</strong> (7
              de enero de 2027).
            </p>
          </div>
          <button
            type="button"
            data-testid="lab02-prefill-statement-btn"
            onClick={handlePrefill}
            className="btn-accent text-xs shrink-0"
          >
            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
            Prellenar desde etapas anteriores
          </button>
        </div>

        <div className="rounded-lg border border-[#28649B]/25 bg-[#DCEAF5]/30 p-3.5 text-xs text-[#152B47] leading-relaxed">
          <strong>Estructura sugerida:</strong> Ayudar a <strong>[empresa]</strong> a fortalecer su
          competitividad mediante <strong>[atributo diferenciador]</strong>, cuestionando{' '}
          <strong>[paradigma actual]</strong> y buscando alcanzar <strong>[meta medible]</strong>{' '}
          para <strong>[fecha]</strong>, con un valor económico potencial de{' '}
          <strong>[cantidad y periodo]</strong>.
        </div>

        <div>
          <label
            htmlFor="lab02-executiveOpportunityStatement"
            className="block text-xs font-bold text-[#152B47] mb-1"
          >
            Declaración ejecutiva <span className="text-[#C24141]">*</span>
          </label>
          <textarea
            id="lab02-executiveOpportunityStatement"
            rows={4}
            value={s5.executiveOpportunityStatement}
            onChange={(e) => updateStage05({ executiveOpportunityStatement: e.target.value })}
            placeholder="Ayudar a [empresa] a fortalecer su competitividad mediante..."
            className="input-field text-sm leading-relaxed"
          />
        </div>

        <RuleFeedbackBox items={feedback} />

        {/* Tres campos obligatorios de cierre */}
        <div className="space-y-4 border-t border-[#E2E8F0] pt-4">
          <h3 className="text-base font-bold text-[#152B47]">
            Preparación de la propuesta y responsabilidad profesional
          </h3>

          <div>
            <label
              htmlFor="lab02-infoToValidate"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              1. ¿Qué información necesito validar con el cliente?{' '}
              <span className="text-[#C24141]">*</span>
            </label>
            <textarea
              id="lab02-infoToValidate"
              rows={3}
              value={s5.infoToValidateWithClient}
              onChange={(e) => updateStage05({ infoToValidateWithClient: e.target.value })}
              placeholder="Ej. Datos históricos de línea base, costos unitarios reales, entrevistas con áreas involucradas y evidencia de los supuestos."
              className="input-field text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="lab02-aspectsForProposal"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              2. ¿Qué aspectos deben incluirse en mi propuesta de consultoría?{' '}
              <span className="text-[#C24141]">*</span>
            </label>
            <textarea
              id="lab02-aspectsForProposal"
              rows={3}
              value={s5.aspectsForProposal}
              onChange={(e) => updateStage05({ aspectsForProposal: e.target.value })}
              placeholder="Ej. Alcance del diagnóstico, cronograma, entregables, supuestos, riesgos, criterios de éxito y plan para evaluar costo-beneficio y ROI."
              className="input-field text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="lab02-professionalResponsibility"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              3. ¿Cuál es mi responsabilidad profesional frente a los resultados esperados?{' '}
              <span className="text-[#C24141]">*</span>
            </label>
            <textarea
              id="lab02-professionalResponsibility"
              rows={3}
              value={s5.professionalResponsibility}
              onChange={(e) => updateStage05({ professionalResponsibility: e.target.value })}
              placeholder="Ej. Transparentar supuestos, diferenciar estimaciones ex ante de resultados garantizados, proteger la confidencialidad y sustentar recomendaciones con evidencia."
              className="input-field text-sm"
            />
          </div>
        </div>

        <CollapsibleExample title="Ver ejemplo de declaración ejecutiva enfocada en valor">
          <p>
            “Ayudar a Distribuidora Comercial del Pacífico a fortalecer su competitividad mediante
            rapidez, confiabilidad y servicio, cuestionando la recaptura manual de pedidos entre
            áreas y buscando alcanzar 200 correcciones mensuales o menos para el 30 de junio de
            2027, con un valor económico potencial de $360,000 en 6 meses.”
          </p>
        </CollapsibleExample>
      </section>
    </div>
  );
};
