import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  Archive,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  Cloud,
  FileCheck2,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Home,
  X,
} from 'lucide-react';
import { COURSE_CONFIG } from '../../config/course';
import { useDossier } from '../../db/DossierContext';

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

const BASE_NAV_ITEMS = [
  { to: '/', label: 'Inicio', icon: Home, end: true },
  { to: '/mi-organizacion', label: 'Mi organización', icon: Building2 },
  { to: '/laboratorios', label: 'Laboratorios', icon: FlaskConical },
  { to: '/proyecto', label: 'Proyecto de consultoría', icon: Briefcase },
  { to: '/indicadores', label: 'Indicadores', icon: Activity },
  { to: '/evidencias', label: 'Evidencias', icon: FileCheck2 },
  { to: '/expediente', label: 'Mi expediente', icon: Archive },
  { to: '/acceso', label: 'Acceso Google', icon: Cloud },
  { to: '/ayuda', label: 'Ayuda', icon: HelpCircle },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}) => {
  const { isProfessor } = useDossier();

  const navItems = isProfessor
    ? [
        ...BASE_NAV_ITEMS.slice(0, 7),
        { to: '/panel-docente', label: 'Panel Docente', icon: GraduationCap },
        ...BASE_NAV_ITEMS.slice(7),
      ]
    : BASE_NAV_ITEMS;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#152B47]/45 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Navegación principal"
        className={`${
          mobileOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden lg:flex'
        } flex-col bg-[#152B47] text-white transition-all duration-200 lg:static ${
          collapsed ? 'w-20' : 'w-68'
        }`}
      >
        {/* Encabezado institucional */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <div className={`min-w-0 ${collapsed ? 'hidden' : 'block'}`}>
            <p className="font-display text-base font-bold tracking-tight text-white truncate">
              {COURSE_CONFIG.appName}
            </p>
            <p className="text-xs font-medium text-[#DCEAF5]/85 truncate">
              {COURSE_CONFIG.institution}
            </p>
          </div>
          {collapsed && (
            <div
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg border border-[#259D9B] bg-[#1E3B61] font-display text-sm font-bold text-white"
              title={`${COURSE_CONFIG.appName} — ${COURSE_CONFIG.institution}`}
            >
              KC
            </div>
          )}

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
            title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
            className="hidden lg:inline-flex rounded-md p-1.5 text-[#DCEAF5] hover:bg-white/10 hover:text-white transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú móvil"
            className="inline-flex lg:hidden rounded-md p-1.5 text-[#DCEAF5] hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Menú de navegación */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isTeacherItem = item.to === '/panel-docente';
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#28649B] text-white shadow-xs'
                      : isTeacherItem
                        ? 'border border-[#259D9B]/50 bg-[#259D9B]/15 text-white hover:bg-[#259D9B]/25'
                        : 'text-[#DCEAF5]/85 hover:bg-white/10 hover:text-white'
                  } ${collapsed ? 'justify-center px-2' : ''}`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Pie institucional */}
        <div className="border-t border-white/10 px-4 py-3.5 text-xs text-[#DCEAF5]/85">
          {collapsed ? (
            <p
              className="text-center font-semibold tracking-wider text-[10px]"
              title={`${COURSE_CONFIG.professor} — ${COURSE_CONFIG.institution}`}
            >
              UK
            </p>
          ) : (
            <div className="space-y-0.5 leading-snug">
              <p className="font-semibold text-white">{COURSE_CONFIG.professor}</p>
              <p className="text-[#DCEAF5]/75">{COURSE_CONFIG.institution}</p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
