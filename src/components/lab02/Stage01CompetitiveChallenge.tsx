import React, { useEffect, useRef } from 'react';
import { Info, RefreshCw } from 'lucide-react';
import { COMPETITIVENESS_OFFICIAL_DEFINITION } from '../../config/labs';
import {
  COMPETITIVE_ATTRIBUTES,
  getLab02FromDossier,
  getLab02Stage01Feedback,
} from '../../domain/lab02';
import { useDossier } from '../../db/DossierContext';
import type { CompetitiveAttribute, Lab02Data } from '../../types/dossier';
import { CollapsibleExample } from '../common/CollapsibleExample';
import { RuleFeedbackBox } from '../common/RuleFeedbackBox';

export const Stage01CompetitiveChallenge: React.FC = () => {
  const { dossier, updateOrganizationProfile, updateLab02 } = useDossier();
  const lab01 = dossier.labs.lab01;
  const lab02 = getLab02FromDossier(dossier);
  const autoSyncedRef = useRef(false);

  const selectedProblem = lab01.stage04.problems.find(
    (p) => p.id === lab01.stage05.selectedProblemId
  );
  const hasLab01Data = Boolean(
    dossier.organizationProfile.organizationName.trim() ||
      selectedProblem?.name.trim() ||
      lab01.stage06.indicators.some((i) => i.name.trim())
  );

  const pullFromLab01 = (force = false) => {
    const firstInd =
      lab01.stage06.indicators.find((i) => i.name.trim()) ?? lab01.stage06.indicators[0];
    const company = dossier.organizationProfile.organizationName.trim();
    const area = selectedProblem?.area.trim() || '';
    const need = selectedProblem?.name.trim()
      ? `${selectedProblem.name.trim()}${selectedProblem.description.trim() ? `: ${selectedProblem.description.trim()}` : ''}`
      : '';
    const customers = dossier.organizationProfile.customersUsers.trim();
    const indName = firstInd?.name.trim()
      ? `${firstInd.name.trim()}${firstInd.unit.trim() ? ` (${firstInd.unit.trim()})` : ''}`
      : '';

    updateLab02((prev) => ({
      ...prev,
      stage01: {
        ...prev.stage01,
        syncedFromLab01: true,
        companyName: force || !prev.stage01.companyName.trim() ? company || prev.stage01.companyName : prev.stage01.companyName,
        interventionArea:
          force || !prev.stage01.interventionArea.trim()
            ? area || prev.stage01.interventionArea
            : prev.stage01.interventionArea,
        identifiedNeed:
          force || !prev.stage01.identifiedNeed.trim()
            ? need || prev.stage01.identifiedNeed
            : prev.stage01.identifiedNeed,
        affectedCustomers:
          force || !prev.stage01.affectedCustomers.trim()
            ? customers || prev.stage01.affectedCustomers
            : prev.stage01.affectedCustomers,
        associatedIndicatorId:
          force || !prev.stage01.associatedIndicatorId
            ? firstInd?.name.trim()
              ? firstInd.id
              : 'manual'
            : prev.stage01.associatedIndicatorId,
        associatedIndicatorName:
          force || !prev.stage01.associatedIndicatorName.trim()
            ? indName || prev.stage01.associatedIndicatorName
            : prev.stage01.associatedIndicatorName,
      },
    }));
  };

  useEffect(() => {
    if (autoSyncedRef.current || !hasLab01Data) return;
    const isStageEmpty =
      !lab02.stage01.companyName.trim() &&
      !lab02.stage01.identifiedNeed.trim() &&
      !lab02.stage01.interventionArea.trim();
    if (isStageEmpty) {
      autoSyncedRef.current = true;
      pullFromLab01(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasLab01Data]);

  const updateStage01 = (patch: Partial<Lab02Data['stage01']>) => {
    updateLab02((prev) => ({
      ...prev,
      stage01: {
        ...prev.stage01,
        ...patch,
      },
    }));
  };

  const toggleAttribute = (attr: CompetitiveAttribute) => {
    const exists = lab02.stage01.competitiveAttributes.includes(attr);
    const next = exists
      ? lab02.stage01.competitiveAttributes.filter((a) => a !== attr)
      : [...lab02.stage01.competitiveAttributes, attr];
    updateStage01({ competitiveAttributes: next });
  };

  const lab01IndicatorsWithNames = lab01.stage06.indicators.filter((i) => i.name.trim());

  const handleIndicatorSelect = (value: string) => {
    if (value === 'manual' || value === '') {
      updateStage01({ associatedIndicatorId: value as 'manual' | '' });
      return;
    }
    const found = lab01.stage06.indicators.find((i) => i.id === value);
    if (found) {
      const formatted = `${found.name.trim()}${found.unit.trim() ? ` (${found.unit.trim()})` : ''}`;
      updateStage01({
        associatedIndicatorId: found.id,
        associatedIndicatorName: formatted,
      });
    }
  };

  const feedback = getLab02Stage01Feedback(lab02);

  return (
    <div className="space-y-6">
      {/* Definición oficial de competitividad + propósito */}
      <section className="rounded-xl border-l-4 border-l-[#259D9B] border border-[#28649B]/25 bg-[#DCEAF5]/40 p-5 space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#152B47]">
          Definición oficial de competitividad
        </p>
        <blockquote className="text-sm sm:text-base font-semibold text-[#152B47] leading-relaxed">
          “{COMPETITIVENESS_OFFICIAL_DEFINITION}”
        </blockquote>
        <p className="text-xs text-[#172B4D]">
          <strong>Objetivo de aprendizaje:</strong> Identificar los paradigmas que limitan la
          competitividad de una organización, explorar alternativas para cuestionarlos y estimar el
          valor potencial que una intervención de consultoría podría generar para la empresa y sus
          clientes.
        </p>
      </section>

      {/* Estado de recuperación desde Laboratorio 01 */}
      {hasLab01Data ? (
        <div className="executive-card p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-[#F8FAFC]">
          <div className="text-xs text-[#172B4D]">
            <p className="font-bold text-[#152B47]">
              Datos detectados del Laboratorio 01 y Mi organización
            </p>
            <p className="text-[#64748B]">
              {dossier.organizationProfile.organizationName || 'Sin empresa'} ·{' '}
              {selectedProblem?.name || 'Problema prioritario sin seleccionar'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => pullFromLab01(true)}
            className="btn-secondary text-xs shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#28649B]" aria-hidden="true" />
            Sincronizar desde Laboratorio 01
          </button>
        </div>
      ) : (
        <div
          role="status"
          data-testid="lab02-manual-capture-notice"
          className="rounded-xl border border-[#D97706]/40 bg-[#D97706]/8 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#172B4D]"
        >
          <Info className="h-5 w-5 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-bold text-[#152B47]">
              Laboratorio 01 aún no registrado en este dispositivo
            </p>
            <p className="text-xs leading-relaxed mt-0.5">
              No te preocupes: puedes capturar los datos manualmente aquí para trabajar en la sesión
              presencial sin bloqueos. Si tienes un respaldo JSON del Laboratorio 01, también
              puedes importarlo en <em>Mi expediente</em>.
            </p>
          </div>
        </div>
      )}

      {/* Formulario de Etapa 1 */}
      <section className="executive-card p-6 space-y-5">
        <div className="space-y-1 border-b border-[#E2E8F0] pb-3">
          <h2 className="text-lg font-bold text-[#152B47]">
            Confirmación del reto competitivo (5 min)
          </h2>
          <p className="text-sm text-[#28649B] font-semibold">
            Pregunta central: ¿Cómo afecta el problema identificado a las características que los
            clientes valoran de la empresa?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label
              htmlFor="lab02-studentName"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              Nombre completo del estudiante <span className="text-[#C24141]">*</span>
            </label>
            <input
              id="lab02-studentName"
              type="text"
              value={dossier.organizationProfile.studentName}
              onChange={(e) => updateOrganizationProfile({ studentName: e.target.value })}
              placeholder="Ej. Laura Elena Morales Pérez"
              className="input-field"
            />
          </div>

          <div>
            <label
              htmlFor="lab02-companyName"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              Empresa u organización <span className="text-[#C24141]">*</span>
            </label>
            <input
              id="lab02-companyName"
              type="text"
              value={lab02.stage01.companyName}
              onChange={(e) => updateStage01({ companyName: e.target.value })}
              placeholder="Nombre real o seudónimo"
              className="input-field"
            />
          </div>

          <div>
            <label
              htmlFor="lab02-interventionArea"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              Área de intervención <span className="text-[#C24141]">*</span>
            </label>
            <input
              id="lab02-interventionArea"
              type="text"
              value={lab02.stage01.interventionArea}
              onChange={(e) => updateStage01({ interventionArea: e.target.value })}
              placeholder="Ej. Logística y despacho, Admisiones, Atención a clientes"
              className="input-field"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="lab02-identifiedNeed"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              Necesidad o problema prioritario identificado <span className="text-[#C24141]">*</span>
            </label>
            <textarea
              id="lab02-identifiedNeed"
              rows={2}
              value={lab02.stage01.identifiedNeed}
              onChange={(e) => updateStage01({ identifiedNeed: e.target.value })}
              placeholder="Describe brevemente la brecha de desempeño prioritaria."
              className="input-field"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="lab02-affectedCustomers"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              Clientes internos o externos afectados <span className="text-[#C24141]">*</span>
            </label>
            <input
              id="lab02-affectedCustomers"
              type="text"
              value={lab02.stage01.affectedCustomers}
              onChange={(e) => updateStage01({ affectedCustomers: e.target.value })}
              placeholder="Ej. Supermercados regionales, pacientes de consulta externa, equipo comercial"
              className="input-field"
            />
          </div>
        </div>

        {/* Selección múltiple de atributos competitivos */}
        <fieldset id="lab02-attributes" className="space-y-2.5">
          <legend className="text-xs font-bold text-[#152B47]">
            Atributos competitivos a fortalecer (selecciona uno o más){' '}
            <span className="text-[#C24141]">*</span>
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {COMPETITIVE_ATTRIBUTES.map((attr) => {
              const selected = lab02.stage01.competitiveAttributes.includes(attr);
              return (
                <button
                  key={attr}
                  type="button"
                  data-testid={`lab02-attr-${attr}`}
                  aria-pressed={selected}
                  onClick={() => toggleAttribute(attr)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#152B47] bg-[#152B47] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#152B47] hover:bg-[#DCEAF5]/40'
                  }`}
                >
                  {attr}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Indicador asociado */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lab01IndicatorsWithNames.length > 0 && (
            <div>
              <label
                htmlFor="lab02-associatedIndicatorSelect"
                className="block text-xs font-bold text-[#152B47] mb-1"
              >
                Preseleccionar indicador desde Laboratorio 01
              </label>
              <select
                id="lab02-associatedIndicatorSelect"
                value={lab02.stage01.associatedIndicatorId}
                onChange={(e) => handleIndicatorSelect(e.target.value)}
                className="input-field"
              >
                <option value="">Selecciona un indicador o edita manualmente...</option>
                {lab01IndicatorsWithNames.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.name} {ind.unit ? `(${ind.unit})` : ''}
                  </option>
                ))}
                <option value="manual">Capturar indicador diferente manualmente</option>
              </select>
            </div>
          )}

          <div className={lab01IndicatorsWithNames.length > 0 ? '' : 'md:col-span-2'}>
            <label
              htmlFor="lab02-associatedIndicatorName"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              Indicador asociado con la necesidad <span className="text-[#C24141]">*</span>
            </label>
            <input
              id="lab02-associatedIndicatorName"
              type="text"
              value={lab02.stage01.associatedIndicatorName}
              onChange={(e) =>
                updateStage01({
                  associatedIndicatorName: e.target.value,
                  associatedIndicatorId: 'manual',
                })
              }
              placeholder="Ej. Correcciones de pedidos mensuales (pedidos/mes)"
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="lab02-problemImpact"
            className="block text-xs font-bold text-[#152B47] mb-1"
          >
            ¿Cómo afecta el problema identificado a las características que los clientes valoran de
            la empresa? <span className="text-[#C24141]">*</span>
          </label>
          <textarea
            id="lab02-problemImpact"
            rows={3}
            value={lab02.stage01.problemImpactOnCustomerValue}
            onChange={(e) => updateStage01({ problemImpactOnCustomerValue: e.target.value })}
            placeholder="Explica concretamente cómo se deteriora la calidad, rapidez, confiabilidad, precio o servicio percibido por el cliente."
            className="input-field"
          />
        </div>

        <CollapsibleExample title="Ver ejemplo de llenado de Etapa 01">
          <p>
            <strong>Empresa:</strong> Distribuidora Comercial del Pacífico ·{' '}
            <strong>Área:</strong> Procesamiento de pedidos y despacho.
            <br />
            <strong>Necesidad:</strong> Elevado volumen de correcciones de pedidos (400 al mes) que
            retrasa entregas y genera inconformidad.
            <br />
            <strong>Atributos competitivos:</strong> Rapidez, Confiabilidad y Servicio.
            <br />
            <strong>Impacto al cliente:</strong> Los clientes reciben pedidos incompletos o fuera
            de ventana, pierden ventas de mostrador y consideran cambiar de proveedor.
          </p>
        </CollapsibleExample>

        <RuleFeedbackBox items={feedback} />
      </section>
    </div>
  );
};
