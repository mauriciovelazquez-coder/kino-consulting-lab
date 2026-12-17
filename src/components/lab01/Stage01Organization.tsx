import React from 'react';
import { useDossier } from '../../db/DossierContext';
import { getStage01Feedback } from '../../domain/feedback';
import type { CollaboratorRange, OrganizationType } from '../../types/dossier';
import { countWords } from '../../utils/formatters';
import { CollapsibleExample } from '../common/CollapsibleExample';
import { RuleFeedbackBox } from '../common/RuleFeedbackBox';

const ORGANIZATION_TYPES: Array<Exclude<OrganizationType, ''>> = [
  'Empresa privada',
  'Institución educativa',
  'Organización gubernamental',
  'Organización de la sociedad civil',
  'Empresa familiar',
  'Otro',
];

const COLLABORATOR_OPTIONS: Array<Exclude<CollaboratorRange, ''>> = [
  '1 a 10',
  '11 a 50',
  '51 a 250',
  '251 a 500',
  'Más de 500',
  'Sin información disponible',
];

export const Stage01Organization: React.FC = () => {
  const { dossier, updateOrganizationProfile, updateLab01 } = useDossier();
  const profile = dossier.organizationProfile;
  const wordCount = countWords(profile.valueProposal);
  const exceedsWords = wordCount > 60;
  const feedback = getStage01Feedback(profile);

  const markConfirmed = () => {
    updateLab01((prev) => ({
      ...prev,
      stage01: { confirmed: true },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Encabezado conceptual */}
      <section className="executive-card p-6 space-y-3 border-l-4 border-l-[#28649B]">
        <p className="text-xs font-bold uppercase tracking-wider text-[#28649B]">
          Pregunta detonadora: ¿Cómo genera valor tu organización?
        </p>
        <p className="text-sm text-[#172B4D] leading-relaxed">
          Todo diagnóstico de competitividad comienza delimitando el sistema organizacional que se va a
          intervenir: qué entrega al mercado, a quién sirve, frente a quién compite y cuál es su propuesta
          de valor diferencial.
        </p>
        <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 text-xs text-[#172B4D]">
          <strong className="text-[#152B47]">Instrucciones de trabajo:</strong> Verifica o completa los
          datos recuperados automáticamente desde <em>Mi organización</em> (cualquier cambio se guarda en tu
          expediente general para los siete laboratorios). Redacta la propuesta de valor en un máximo de 60
          palabras.
        </div>
      </section>

      <CollapsibleExample title="Ejemplo de propuesta de valor (sector educación superior)">
        <p className="italic text-[#152B47]">
          “Una universidad privada que ofrece formación profesional orientada al mercado laboral regional,
          mediante programas flexibles, atención personalizada y vinculación empresarial.”
        </p>
        <p className="text-xs text-[#64748B] mt-2">
          Extensión: 21 palabras. Define claramente el tipo de institución, oferta, segmento y atributos
          diferenciadores.
        </p>
      </CollapsibleExample>

      {/* Formulario conectado a Mi organización */}
      <section className="executive-card p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label htmlFor="studentName" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Nombre completo del estudiante <span className="text-[#C24141]">*</span>
            </label>
            <input
              id="studentName"
              type="text"
              className="input-field"
              value={profile.studentName}
              onChange={(e) => {
                updateOrganizationProfile({ studentName: e.target.value });
                markConfirmed();
              }}
              placeholder="Ej. Ana Sofía López García"
            />
          </div>

          <div>
            <label htmlFor="organizationName" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Organización (o seudónimo autorizado) <span className="text-[#C24141]">*</span>
            </label>
            <input
              id="organizationName"
              type="text"
              className="input-field"
              value={profile.organizationName}
              onChange={(e) => {
                updateOrganizationProfile({ organizationName: e.target.value });
                markConfirmed();
              }}
              placeholder="Nombre de la empresa o institución"
            />
          </div>

          <div>
            <label htmlFor="sector" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Sector económico <span className="text-[#C24141]">*</span>
            </label>
            <input
              id="sector"
              type="text"
              className="input-field"
              value={profile.sector}
              onChange={(e) => {
                updateOrganizationProfile({ sector: e.target.value });
                markConfirmed();
              }}
              placeholder="Ej. Educación superior, manufactura, servicios de salud..."
            />
          </div>

          <div>
            <label htmlFor="organizationType" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Tipo de organización
            </label>
            <select
              id="organizationType"
              className="input-field"
              value={profile.organizationType}
              onChange={(e) => {
                updateOrganizationProfile({
                  organizationType: e.target.value as OrganizationType,
                });
                markConfirmed();
              }}
            >
              <option value="">Selecciona una opción...</option>
              {ORGANIZATION_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="city" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Ciudad
            </label>
            <input
              id="city"
              type="text"
              className="input-field"
              value={profile.city}
              onChange={(e) => {
                updateOrganizationProfile({ city: e.target.value });
                markConfirmed();
              }}
              placeholder="Ej. Hermosillo"
            />
          </div>

          <div>
            <label htmlFor="state" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Estado
            </label>
            <input
              id="state"
              type="text"
              className="input-field"
              value={profile.state}
              onChange={(e) => {
                updateOrganizationProfile({ state: e.target.value });
                markConfirmed();
              }}
              placeholder="Ej. Sonora"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="collaboratorsRange" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Número de colaboradores <span className="text-[#C24141]">*</span>
            </label>
            <select
              id="collaboratorsRange"
              className="input-field"
              value={profile.collaboratorsRange}
              onChange={(e) => {
                updateOrganizationProfile({
                  collaboratorsRange: e.target.value as CollaboratorRange,
                });
                markConfirmed();
              }}
            >
              <option value="">Selecciona un rango...</option>
              {COLLABORATOR_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="productsServices" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Principales productos o servicios <span className="text-[#C24141]">*</span>
            </label>
            <textarea
              id="productsServices"
              rows={2}
              className="input-field"
              value={profile.productsServices}
              onChange={(e) => {
                updateOrganizationProfile({ productsServices: e.target.value });
                markConfirmed();
              }}
              placeholder="Describe los productos o servicios centrales."
            />
          </div>

          <div>
            <label htmlFor="customersUsers" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Principales clientes o usuarios <span className="text-[#C24141]">*</span>
            </label>
            <textarea
              id="customersUsers"
              rows={2}
              className="input-field"
              value={profile.customersUsers}
              onChange={(e) => {
                updateOrganizationProfile({ customersUsers: e.target.value });
                markConfirmed();
              }}
              placeholder="¿Quiénes reciben o compran el producto/servicio?"
            />
          </div>

          <div>
            <label htmlFor="competitors" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Principales competidores <span className="text-[#C24141]">*</span>
            </label>
            <textarea
              id="competitors"
              rows={2}
              className="input-field"
              value={profile.competitors}
              onChange={(e) => {
                updateOrganizationProfile({ competitors: e.target.value });
                markConfirmed();
              }}
              placeholder="¿Con quiénes compite directa o indirectamente?"
            />
          </div>

          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="valueProposal" className="block text-sm font-semibold text-[#152B47]">
                Propuesta de valor (máximo 60 palabras) <span className="text-[#C24141]">*</span>
              </label>
              <span
                data-testid="value-proposal-counter"
                className={`text-xs font-bold ${
                  exceedsWords ? 'text-[#C24141]' : 'text-[#28649B]'
                }`}
              >
                {wordCount} / 60 palabras
              </span>
            </div>
            <textarea
              id="valueProposal"
              rows={3}
              className={`input-field ${exceedsWords ? 'border-[#C24141]' : ''}`}
              value={profile.valueProposal}
              onChange={(e) => {
                updateOrganizationProfile({ valueProposal: e.target.value });
                markConfirmed();
              }}
              placeholder="Explica de forma concreta qué valor diferencial entrega la organización."
            />
            {exceedsWords && (
              <p className="mt-1 text-xs font-semibold text-[#C24141]">
                Has excedido el límite de 60 palabras. Reduce {wordCount - 60} palabra(s).
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label htmlFor="generalDescription" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Descripción general de la organización (opcional)
            </label>
            <textarea
              id="generalDescription"
              rows={2}
              className="input-field"
              value={profile.generalDescription}
              onChange={(e) => {
                updateOrganizationProfile({ generalDescription: e.target.value });
                markConfirmed();
              }}
              placeholder="Contexto breve: años de operación, modelo de servicio o alcance regional."
            />
          </div>
        </div>
      </section>

      <RuleFeedbackBox items={feedback} />
    </div>
  );
};
