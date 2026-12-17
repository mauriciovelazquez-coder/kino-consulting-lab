import React from 'react';
import { Building2, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDossier } from '../db/DossierContext';
import type { CollaboratorRange, OrganizationType } from '../types/dossier';
import { countWords } from '../utils/formatters';

const ORGANIZATION_TYPES: Array<Exclude<OrganizationType, ''>> = [
  'Empresa privada',
  'Institución educativa',
  'Organización gubernamental',
  'Organización de la sociedad civil',
  'Empresa familiar',
  'Otro',
];

const COLLABORATOR_RANGES: Array<Exclude<CollaboratorRange, ''>> = [
  '1 a 10',
  '11 a 50',
  '51 a 250',
  '251 a 500',
  'Más de 500',
  'Sin información disponible',
];

export const OrganizationPage: React.FC = () => {
  const { dossier, updateOrganizationProfile, updateProjectTitle } = useDossier();
  const profile = dossier.organizationProfile;
  const valueProposalWords = countWords(profile.valueProposal);
  const exceedsValueWords = valueProposalWords > 60;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#152B47] flex items-center gap-2.5">
            <Building2 className="h-6 w-6 text-[#28649B]" aria-hidden="true" />
            Mi organización
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Expediente general reutilizable automáticamente en todos los laboratorios de la materia.
          </p>
        </div>
        <Link to="/laboratorios/lab-01" className="btn-primary text-xs">
          Ir al Laboratorio 01
        </Link>
      </div>

      {/* Recomendación de confidencialidad */}
      <div className="rounded-xl border border-[#28649B]/30 bg-[#DCEAF5]/45 p-4 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-[#28649B] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-sm text-[#152B47] leading-relaxed">
          <p className="font-bold">Recomendación de confidencialidad</p>
          <p>
            Utiliza información autorizada para fines académicos. Puedes emplear un seudónimo para
            proteger la identidad de la organización.
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="executive-card p-6 space-y-6"
        aria-label="Expediente general de la organización"
      >
        <div>
          <label htmlFor="org-project-title" className="block text-sm font-semibold text-[#152B47] mb-1.5">
            Título del proyecto de consultoría
          </label>
          <input
            id="org-project-title"
            type="text"
            className="input-field"
            value={dossier.projectTitle}
            onChange={(e) => updateProjectTitle(e.target.value)}
            placeholder="Ej. Diagnóstico de Competitividad Organizacional"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label htmlFor="org-studentName" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Nombre completo del estudiante
            </label>
            <input
              id="org-studentName"
              type="text"
              className="input-field"
              value={profile.studentName}
              onChange={(e) => updateOrganizationProfile({ studentName: e.target.value })}
              placeholder="Nombre(s) y apellidos"
            />
          </div>

          <div>
            <label htmlFor="org-name" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Nombre de la organización o seudónimo
            </label>
            <input
              id="org-name"
              type="text"
              className="input-field"
              value={profile.organizationName}
              onChange={(e) => updateOrganizationProfile({ organizationName: e.target.value })}
              placeholder="Ej. Comercializadora del Pacífico (o seudónimo)"
            />
          </div>

          <div>
            <label htmlFor="org-sector" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Sector económico
            </label>
            <input
              id="org-sector"
              type="text"
              className="input-field"
              value={profile.sector}
              onChange={(e) => updateOrganizationProfile({ sector: e.target.value })}
              placeholder="Ej. Educación superior, manufactura, servicios de salud..."
            />
          </div>

          <div>
            <label htmlFor="org-type" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Tipo de organización
            </label>
            <select
              id="org-type"
              className="input-field"
              value={profile.organizationType}
              onChange={(e) =>
                updateOrganizationProfile({ organizationType: e.target.value as OrganizationType })
              }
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
            <label htmlFor="org-city" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Ciudad
            </label>
            <input
              id="org-city"
              type="text"
              className="input-field"
              value={profile.city}
              onChange={(e) => updateOrganizationProfile({ city: e.target.value })}
              placeholder="Ej. Hermosillo"
            />
          </div>

          <div>
            <label htmlFor="org-state" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Estado
            </label>
            <input
              id="org-state"
              type="text"
              className="input-field"
              value={profile.state}
              onChange={(e) => updateOrganizationProfile({ state: e.target.value })}
              placeholder="Ej. Sonora"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="org-collaborators" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Número aproximado de colaboradores
            </label>
            <select
              id="org-collaborators"
              className="input-field"
              value={profile.collaboratorsRange}
              onChange={(e) =>
                updateOrganizationProfile({
                  collaboratorsRange: e.target.value as CollaboratorRange,
                })
              }
            >
              <option value="">Selecciona un rango...</option>
              {COLLABORATOR_RANGES.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="org-products" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Principales productos o servicios
            </label>
            <textarea
              id="org-products"
              rows={2}
              className="input-field"
              value={profile.productsServices}
              onChange={(e) => updateOrganizationProfile({ productsServices: e.target.value })}
              placeholder="Describe brevemente los principales productos o servicios que ofrece la organización."
            />
          </div>

          <div>
            <label htmlFor="org-customers" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Principales clientes o usuarios
            </label>
            <textarea
              id="org-customers"
              rows={2}
              className="input-field"
              value={profile.customersUsers}
              onChange={(e) => updateOrganizationProfile({ customersUsers: e.target.value })}
              placeholder="Segmentos principales a los que sirve."
            />
          </div>

          <div>
            <label htmlFor="org-competitors" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Principales competidores
            </label>
            <textarea
              id="org-competitors"
              rows={2}
              className="input-field"
              value={profile.competitors}
              onChange={(e) => updateOrganizationProfile({ competitors: e.target.value })}
              placeholder="Competidores directos o sustitutos relevantes."
            />
          </div>

          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="org-value-proposal" className="block text-sm font-semibold text-[#152B47]">
                Propuesta de valor (máximo 60 palabras)
              </label>
              <span
                className={`text-xs font-semibold ${
                  exceedsValueWords ? 'text-[#C24141]' : 'text-[#64748B]'
                }`}
              >
                {valueProposalWords} / 60 palabras
              </span>
            </div>
            <textarea
              id="org-value-proposal"
              rows={3}
              className={`input-field ${exceedsValueWords ? 'border-[#C24141]' : ''}`}
              value={profile.valueProposal}
              onChange={(e) => updateOrganizationProfile({ valueProposal: e.target.value })}
              placeholder="¿Qué valor diferencial promete entregar la organización a sus clientes o usuarios?"
            />
            {exceedsValueWords && (
              <p className="mt-1 text-xs font-medium text-[#C24141]">
                La propuesta de valor supera el máximo de 60 palabras. Sintetízala para continuar en el Laboratorio 01.
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label htmlFor="org-general-desc" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              Descripción general de la organización
            </label>
            <textarea
              id="org-general-desc"
              rows={3}
              className="input-field"
              value={profile.generalDescription}
              onChange={(e) => updateOrganizationProfile({ generalDescription: e.target.value })}
              placeholder="Contexto general, historia breve, modelo operativo o alcance geográfico."
            />
          </div>
        </div>
      </form>
    </div>
  );
};
