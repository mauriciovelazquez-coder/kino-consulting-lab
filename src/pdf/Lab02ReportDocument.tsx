import React from 'react';
import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { COURSE_CONFIG } from '../config/course';
import { COMPETITIVENESS_OFFICIAL_DEFINITION } from '../config/labs';
import {
  calculateLab02EconomicValue,
  getEconomicBenefitLabel,
  getLab02FromDossier,
  getPerspectiveTitle,
  UNIT2_PERSPECTIVES,
} from '../domain/lab02';
import type { DossierRecord } from '../types/dossier';
import { formatCurrencyMxn, formatDateEsMx } from '../utils/formatters';
import { ensurePdfFontsRegistered } from './registerFonts';

ensurePdfFontsRegistered();

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Source Sans 3',
    fontSize: 8.6,
    color: '#172B4D',
    backgroundColor: '#FFFFFF',
    paddingTop: 26,
    paddingBottom: 20,
    paddingHorizontal: 32,
    lineHeight: 1.3,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  headerBanner: {
    backgroundColor: '#152B47',
    borderRadius: 4,
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  headerInstitution: {
    fontFamily: 'Barlow',
    fontSize: 8,
    fontWeight: 600,
    color: '#DCEAF5',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  headerTitle: {
    fontFamily: 'Barlow',
    fontSize: 13.5,
    fontWeight: 700,
    color: '#FFFFFF',
    lineHeight: 1.22,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 8.3,
    color: '#DCEAF5',
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 4,
    padding: 6.5,
    marginBottom: 7,
  },
  metaCell: {
    width: '33.33%',
    paddingRight: 8,
    marginBottom: 2.5,
  },
  metaLabel: {
    fontSize: 7,
    fontWeight: 700,
    color: '#64748B',
    textTransform: 'uppercase',
  },
  metaValue: {
    fontSize: 8.6,
    fontWeight: 600,
    color: '#152B47',
  },
  definitionBox: {
    borderLeftWidth: 3,
    borderLeftColor: '#259D9B',
    backgroundColor: '#DCEAF5',
    borderRadius: 3,
    paddingVertical: 5,
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  definitionLabel: {
    fontFamily: 'Barlow',
    fontSize: 7.5,
    fontWeight: 700,
    color: '#152B47',
    textTransform: 'uppercase',
    marginBottom: 1.5,
  },
  sectionTitle: {
    fontFamily: 'Barlow',
    fontSize: 10.6,
    fontWeight: 700,
    color: '#152B47',
    borderBottomWidth: 1.5,
    borderBottomColor: '#28649B',
    paddingBottom: 2,
    marginTop: 7,
    marginBottom: 5,
  },
  subTitle: {
    fontFamily: 'Barlow',
    fontSize: 8.8,
    fontWeight: 700,
    color: '#28649B',
    marginTop: 3,
    marginBottom: 2,
  },
  card: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 4,
    padding: 7,
    marginBottom: 5.5,
    backgroundColor: '#FFFFFF',
  },
  softCard: {
    borderWidth: 1,
    borderColor: '#DCEAF5',
    borderRadius: 4,
    padding: 7,
    marginBottom: 6,
    backgroundColor: '#F8FAFC',
  },
  highlightCard: {
    borderWidth: 1.5,
    borderColor: '#28649B',
    borderRadius: 4,
    padding: 9,
    marginBottom: 7,
    backgroundColor: '#F5F9FC',
  },
  rowTwoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  rowThreeCol: {
    flexDirection: 'row',
    gap: 6,
  },
  colHalf: {
    width: '50%',
  },
  colThird: {
    width: '33.33%',
  },
  table: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 3,
    marginBottom: 6,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#152B47',
    color: '#FFFFFF',
    paddingVertical: 4.5,
    paddingHorizontal: 5,
    fontSize: 7.4,
    fontWeight: 700,
  },
  tableRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 4.5,
    paddingHorizontal: 5,
    fontSize: 7.6,
  },
  tableRowAlt: {
    backgroundColor: '#F8FAFC',
  },
  badgeFact: {
    color: '#16835F',
    fontWeight: 700,
    fontSize: 7,
  },
  badgeAssumption: {
    color: '#D97706',
    fontWeight: 700,
    fontSize: 7,
  },
  badgeNA: {
    color: '#64748B',
    fontWeight: 700,
    fontSize: 7.2,
  },
  badgeAttr: {
    backgroundColor: '#DCEAF5',
    color: '#152B47',
    borderRadius: 2,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    fontSize: 7.2,
    fontWeight: 700,
    marginRight: 4,
    marginBottom: 3,
  },
  attrRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 2,
  },
  kpiBox: {
    borderWidth: 1,
    borderColor: '#DCEAF5',
    borderRadius: 3,
    backgroundColor: '#F8FAFC',
    padding: 6,
    flex: 1,
  },
  kpiLabel: {
    fontSize: 6.9,
    fontWeight: 700,
    color: '#64748B',
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  kpiValue: {
    fontFamily: 'Barlow',
    fontSize: 10.5,
    fontWeight: 700,
    color: '#152B47',
  },
  kpiValueAccent: {
    fontFamily: 'Barlow',
    fontSize: 11,
    fontWeight: 700,
    color: '#259D9B',
  },
  warningNote: {
    borderLeftWidth: 3,
    borderLeftColor: '#D97706',
    backgroundColor: '#FFFBEB',
    paddingVertical: 5,
    paddingHorizontal: 7,
    fontSize: 7.5,
    color: '#172B4D',
    marginTop: 3,
    marginBottom: 4,
  },
  infoNote: {
    borderLeftWidth: 3,
    borderLeftColor: '#28649B',
    backgroundColor: '#F0F6FB',
    paddingVertical: 5,
    paddingHorizontal: 7,
    fontSize: 7.5,
    color: '#152B47',
    marginTop: 4,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#CBD5E1',
    paddingTop: 6,
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 7.5,
    color: '#64748B',
  },
  bold: {
    fontWeight: 700,
    color: '#152B47',
  },
  muted: {
    color: '#64748B',
    fontSize: 7.6,
  },
});

interface Lab02ReportDocumentProps {
  dossier: DossierRecord;
}

export const Lab02ReportDocument: React.FC<Lab02ReportDocumentProps> = ({ dossier }) => {
  const profile = dossier.organizationProfile;
  const lab02 = getLab02FromDossier(dossier);
  const econ = calculateLab02EconomicValue(lab02.stage04);
  const reportDate = formatDateEsMx(lab02.completedAt ?? dossier.updatedAt);

  return (
    <Document
      title={`Reporte Ejecutivo Laboratorio 02 — ${lab02.stage01.companyName || profile.organizationName || 'Organización'}`}
      author={profile.studentName || COURSE_CONFIG.appName}
      subject={COURSE_CONFIG.courseName}
    >
      {/* ==================== PÁGINA 1: RETO COMPETITIVO Y PARADIGMAS ==================== */}
      <Page size="LETTER" style={styles.page}>
        <View>
        <View style={styles.headerBanner}>
          <Text style={styles.headerInstitution}>
            {COURSE_CONFIG.institution} · {COURSE_CONFIG.program}
          </Text>
          <Text style={styles.headerTitle}>
            Laboratorio 02 — Transformación de paradigmas y generación de valor competitivo
          </Text>
          <Text style={styles.headerSubtitle}>
            {COURSE_CONFIG.courseName} · Puente hacia Entregable 1 (7 de enero de 2027)
          </Text>
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>Estudiante</Text>
            <Text style={styles.metaValue}>{profile.studentName || 'Sin capturar'}</Text>
          </View>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>Empresa / Organización</Text>
            <Text style={styles.metaValue}>
              {lab02.stage01.companyName || profile.organizationName || 'Sin capturar'}
            </Text>
          </View>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>Área de intervención</Text>
            <Text style={styles.metaValue}>{lab02.stage01.interventionArea || 'Sin capturar'}</Text>
          </View>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>Fecha del reporte</Text>
            <Text style={styles.metaValue}>{reportDate}</Text>
          </View>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>Modalidad</Text>
            <Text style={styles.metaValue}>Individual, práctica guiada (35 min)</Text>
          </View>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>Evaluación</Text>
            <Text style={styles.metaValue}>5% · Entrega completa / no entrega</Text>
          </View>
        </View>

        <View style={styles.definitionBox}>
          <Text style={styles.definitionLabel}>Definición oficial de competitividad</Text>
          <Text>{COMPETITIVENESS_OFFICIAL_DEFINITION}</Text>
        </View>

        <Text style={styles.sectionTitle}>1. El reto competitivo de la empresa</Text>
        <View style={styles.card}>
          <View style={[styles.rowTwoCol, { marginBottom: 4 }]}>
            <View style={styles.colHalf}>
              <Text style={styles.subTitle}>Necesidad identificada</Text>
              <Text>{lab02.stage01.identifiedNeed || 'Pendiente de capturar'}</Text>
            </View>
            <View style={styles.colHalf}>
              <Text style={styles.subTitle}>Clientes internos o externos afectados</Text>
              <Text>{lab02.stage01.affectedCustomers || 'Pendiente de capturar'}</Text>
            </View>
          </View>

          <View style={[styles.rowTwoCol, { marginBottom: 4 }]}>
            <View style={styles.colHalf}>
              <Text style={styles.subTitle}>Atributos competitivos a fortalecer</Text>
              {lab02.stage01.competitiveAttributes.length > 0 ? (
                <View style={styles.attrRow}>
                  {lab02.stage01.competitiveAttributes.map((attr) => (
                    <Text key={attr} style={styles.badgeAttr}>
                      {attr}
                    </Text>
                  ))}
                </View>
              ) : (
                <Text style={styles.muted}>Sin atributos seleccionados</Text>
              )}
            </View>
            <View style={styles.colHalf}>
              <Text style={styles.subTitle}>Indicador asociado con la necesidad</Text>
              <Text>{lab02.stage01.associatedIndicatorName || 'Pendiente de capturar'}</Text>
            </View>
          </View>

          <View style={{ borderTopWidth: 1, borderTopColor: '#E2E8F0', paddingTop: 4 }}>
            <Text style={styles.subTitle}>
              ¿Cómo afecta el problema a las características que los clientes valoran?
            </Text>
            <Text>{lab02.stage01.problemImpactOnCustomerValue || 'Pendiente de capturar'}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>2. Matriz de paradigmas y supuestos</Text>
        <Text style={[styles.muted, { marginBottom: 5 }]}>
          Análisis que distingue hechos comprobados de supuestos pendientes de validar, articulando
          el aprendizaje de doble ciclo (Argyris y Schön) frente a la inercia organizacional y la
          parálisis de paradigma (Barker).
        </Text>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={{ width: '21%', paddingRight: 4 }}>Paradigma actual y clasificación</Text>
            <Text style={{ width: '19%', paddingRight: 4 }}>¿Por qué existe?</Text>
            <Text style={{ width: '20%', paddingRight: 4 }}>Consecuencia competitiva</Text>
            <Text style={{ width: '20%', paddingRight: 4 }}>Evidencia disponible</Text>
            <Text style={{ width: '20%' }}>¿Cómo comprobarlo?</Text>
          </View>
          {lab02.stage02.paradigms.map((p, idx) => (
            <View
              key={p.id}
              style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}
              wrap={false}
            >
              <View style={{ width: '21%', paddingRight: 4 }}>
                <Text style={styles.bold}>P{idx + 1}: </Text>
                <Text>{p.currentParadigm || '—'}</Text>
                <Text
                  style={[
                    { marginTop: 3 },
                    p.evidenceClassification === 'hecho_comprobado'
                      ? styles.badgeFact
                      : styles.badgeAssumption,
                  ]}
                >
                  {p.evidenceClassification === 'hecho_comprobado'
                    ? '● Hecho comprobado'
                    : '● Supuesto pendiente de validar'}
                </Text>
              </View>
              <Text style={{ width: '19%', paddingRight: 4 }}>{p.whyItExists || '—'}</Text>
              <Text style={{ width: '20%', paddingRight: 4 }}>
                {p.competitiveConsequence || '—'}
              </Text>
              <Text style={{ width: '20%', paddingRight: 4 }}>{p.availableEvidence || '—'}</Text>
              <Text style={{ width: '20%' }}>{p.howToVerify || '—'}</Text>
            </View>
          ))}
        </View>
        </View>

        <View style={styles.footer}>
          <Text>
            {COURSE_CONFIG.professor} · {COURSE_CONFIG.institution} · Laboratorio 02
          </Text>
          <Text>Página 1 de 3</Text>
        </View>
      </Page>

      {/* ==================== PÁGINA 2: NUEVOS PARADIGMAS Y VALOR POTENCIAL ==================== */}
      <Page size="LETTER" style={styles.page}>
        <View>
        <Text style={[styles.sectionTitle, { marginTop: 0 }]}>
          3. Exploración de nuevos paradigmas (Unidad 2)
        </Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={{ width: '26%', paddingRight: 5 }}>Perspectiva de Unidad 2</Text>
            <Text style={{ width: '14%', paddingRight: 5 }}>Aplicabilidad</Text>
            <Text style={{ width: '60%' }}>Oportunidad identificada / Justificación</Text>
          </View>
          {UNIT2_PERSPECTIVES.map((meta, idx) => {
            const item = lab02.stage03.perspectives.find((p) => p.id === meta.id);
            const isNA = Boolean(item?.notApplicable);
            return (
              <View
                key={meta.id}
                style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}
                wrap={false}
              >
                <View style={{ width: '26%', paddingRight: 5 }}>
                  <Text style={styles.bold}>
                    {meta.number}. {meta.title}
                  </Text>
                  <Text style={styles.muted}>{meta.reflectionQuestion}</Text>
                </View>
                <Text
                  style={[
                    { width: '14%', paddingRight: 5 },
                    isNA ? styles.badgeNA : styles.badgeFact,
                  ]}
                >
                  {isNA ? 'No aplicable' : 'Explorado'}
                </Text>
                <Text style={{ width: '60%' }}>
                  {isNA
                    ? `Justificación: ${item?.notApplicableJustification || 'Pendiente de justificar'}`
                    : item?.opportunity || 'Pendiente de capturar'}
                </Text>
              </View>
            );
          })}
        </View>

        <Text style={styles.subTitle}>Comparativa de las dos alternativas más pertinentes</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={{ width: '26%', paddingRight: 4 }}>Alternativa (y enfoque)</Text>
            <Text style={{ width: '24%', paddingRight: 4 }}>Paradigma que transforma</Text>
            <Text style={{ width: '16%', paddingRight: 4 }}>Atributo que fortalece</Text>
            <Text style={{ width: '34%' }}>Beneficio potencial</Text>
          </View>
          {lab02.stage03.priorityAlternatives.map((alt, idx) => (
            <View
              key={alt.id}
              style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}
              wrap={false}
            >
              <View style={{ width: '26%', paddingRight: 4 }}>
                <Text style={styles.bold}>
                  {idx + 1}. {alt.alternative || '—'}
                </Text>
                {alt.sourcePerspectiveId ? (
                  <Text style={styles.muted}>
                    Enfoque: {getPerspectiveTitle(alt.sourcePerspectiveId)}
                  </Text>
                ) : null}
              </View>
              <Text style={{ width: '24%', paddingRight: 4 }}>
                {alt.paradigmTransformed || '—'}
              </Text>
              <Text style={{ width: '16%', paddingRight: 4, fontWeight: 700, color: '#28649B' }}>
                {alt.competitiveAttribute || '—'}
              </Text>
              <Text style={{ width: '34%' }}>{alt.potentialBenefit || '—'}</Text>
            </View>
          ))}
        </View>

        <View style={styles.infoNote}>
          <Text>
            <Text style={styles.bold}>Nota metodológica: </Text>
            Esta exploración es previa al diagnóstico formal. No representa todavía la selección de
            una intervención definitiva sin evidencia empírica y análisis costo-beneficio / ROI.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>4. Estimación del valor competitivo y económico</Text>
        <View style={[styles.rowThreeCol, { marginBottom: 6 }]}>
          <View style={[styles.softCard, styles.colThird, { marginBottom: 0 }]}>
            <Text style={styles.subTitle}>Valor para el cliente</Text>
            <Text>{lab02.stage04.customerValue || 'Pendiente de capturar'}</Text>
          </View>
          <View style={[styles.softCard, styles.colThird, { marginBottom: 0 }]}>
            <Text style={styles.subTitle}>Valor competitivo</Text>
            <Text>{lab02.stage04.competitiveValue || 'Pendiente de capturar'}</Text>
          </View>
          <View style={[styles.softCard, styles.colThird, { marginBottom: 0 }]}>
            <Text style={styles.subTitle}>Valor económico</Text>
            <Text>{lab02.stage04.economicValueDescription || 'Pendiente de capturar'}</Text>
          </View>
        </View>

        <View style={styles.card} wrap={false}>
          <Text style={styles.subTitle}>
            Cálculo de valor económico potencial = Mejora estimada × Valor unitario × Periodo
          </Text>

          <View style={[styles.rowTwoCol, { marginBottom: 5, marginTop: 2 }]}>
            <View style={styles.colHalf}>
              <Text>
                <Text style={styles.bold}>Indicador: </Text>
                {lab02.stage04.indicatorName || '—'}
                {lab02.stage04.indicatorUnit ? ` (${lab02.stage04.indicatorUnit})` : ''}
              </Text>
              <Text>
                <Text style={styles.bold}>Tipo de beneficio: </Text>
                {getEconomicBenefitLabel(lab02.stage04.benefitType)}
              </Text>
              <Text>
                <Text style={styles.bold}>Fecha estimada: </Text>
                {lab02.stage04.targetDate || '—'}
              </Text>
            </View>
            <View style={styles.colHalf}>
              <Text>
                <Text style={styles.bold}>Situación actual → Meta: </Text>
                {lab02.stage04.isBaselinePending
                  ? 'Línea base pendiente'
                  : `${lab02.stage04.currentSituation ?? '—'} → ${lab02.stage04.proposedTarget ?? '—'} (${lab02.stage04.direction})`}
              </Text>
              <Text>
                <Text style={styles.bold}>Valor unitario: </Text>
                {formatCurrencyMxn(lab02.stage04.unitEconomicValue)}{' '}
                {lab02.stage04.unitEconomicLabel || ''}
              </Text>
              <Text>
                <Text style={styles.bold}>Periodo de cálculo: </Text>
                {lab02.stage04.periodCount ?? '—'} {lab02.stage04.periodUnit || 'meses'}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 6, marginTop: 3 }}>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiLabel}>Mejora estimada / periodo</Text>
              <Text style={styles.kpiValue}>
                {econ.status === 'calculated' && econ.estimatedImprovementPerPeriod !== null
                  ? `${econ.estimatedImprovementPerPeriod} ${lab02.stage04.indicatorUnit}`
                  : econ.status === 'pending_baseline'
                    ? 'Pendiente'
                    : '—'}
              </Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiLabel}>Valor por periodo</Text>
              <Text style={styles.kpiValue}>
                {econ.status === 'calculated' ? formatCurrencyMxn(econ.valuePerPeriod) : '—'}
              </Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiLabel}>Valor económico potencial total</Text>
              <Text style={styles.kpiValueAccent}>
                {econ.status === 'calculated'
                  ? formatCurrencyMxn(econ.totalPotentialValue)
                  : econ.status === 'pending_baseline'
                    ? 'Línea base pendiente'
                    : '—'}
              </Text>
            </View>
          </View>

          {lab02.stage04.isBaselinePending && lab02.stage04.baselinePendingPlan ? (
            <Text style={[styles.muted, { marginTop: 4 }]}>
              <Text style={styles.bold}>Plan para obtener línea base: </Text>
              {lab02.stage04.baselinePendingPlan}
            </Text>
          ) : null}

          <Text style={[styles.muted, { marginTop: 4 }]}>
            <Text style={styles.bold}>Supuestos pendientes de validación: </Text>
            {lab02.stage04.pendingAssumptions || 'Pendiente de documentar'}
          </Text>
        </View>

        <View style={styles.warningNote}>
          <Text>
            <Text style={styles.bold}>Advertencia metodológica: </Text>
            Reducir costos, liberar tiempo operativo e incrementar ingresos son beneficios distintos;
            no deben contabilizarse dos veces ni presentarse proyecciones (ex ante) como resultados
            garantizados (ex post).
          </Text>
        </View>
        </View>

        <View style={styles.footer}>
          <Text>
            {COURSE_CONFIG.professor} · {COURSE_CONFIG.institution} · Laboratorio 02
          </Text>
          <Text>Página 2 de 3</Text>
        </View>
      </Page>

      {/* ==================== PÁGINA 3: DECLARACIÓN EJECUTIVA Y RESPONSABILIDAD ==================== */}
      <Page size="LETTER" style={styles.page}>
        <View>
        <Text style={[styles.sectionTitle, { marginTop: 0 }]}>
          5. Declaración ejecutiva de la oportunidad de consultoría
        </Text>

        <View style={styles.highlightCard}>
          <Text style={[styles.metaLabel, { color: '#28649B', marginBottom: 4 }]}>
            Oportunidad de consultoría basada en valor (insumo directo para Entregable 1)
          </Text>
          <Text style={{ fontSize: 10, lineHeight: 1.45, color: '#152B47', fontWeight: 600 }}>
            {lab02.stage05.executiveOpportunityStatement || 'Declaración pendiente de redactar'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.subTitle}>1. ¿Qué información necesito validar con el cliente?</Text>
          <Text style={{ lineHeight: 1.4 }}>
            {lab02.stage05.infoToValidateWithClient || 'Pendiente de capturar'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.subTitle}>
            2. ¿Qué aspectos deben incluirse en mi propuesta de consultoría?
          </Text>
          <Text style={{ lineHeight: 1.4 }}>
            {lab02.stage05.aspectsForProposal || 'Pendiente de capturar'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.subTitle}>
            3. ¿Cuál es mi responsabilidad profesional frente a los resultados esperados?
          </Text>
          <Text style={{ lineHeight: 1.4 }}>
            {lab02.stage05.professionalResponsibility || 'Pendiente de capturar'}
          </Text>
        </View>

        <View style={styles.softCard}>
          <Text style={[styles.subTitle, { marginTop: 0 }]}>
            Criterio de evaluación del Laboratorio 02
          </Text>
          <Text style={{ fontSize: 8.1, lineHeight: 1.38 }}>
            Este laboratorio representa el <Text style={styles.bold}>5% de la calificación final</Text>{' '}
            de la materia y se evalúa únicamente por{' '}
            <Text style={styles.bold}>entrega completa / no entrega</Text>. No incluye rúbrica
            numérica por puntos; la rúbrica ponderada corresponde al proyecto final de consultoría
            (Entregas 1 a 4, 65% de la calificación final).
          </Text>
        </View>

        <View style={[styles.infoNote, { marginTop: 8 }]}>
          <Text style={styles.muted}>
            <Text style={styles.bold}>Nota de integridad y confidencialidad: </Text>
            Documento generado localmente en el navegador por Kino Consulting Lab (Universidad Kino).
            Los cálculos y estimaciones presentados tienen carácter preliminar (ex ante) y deben
            validarse con evidencia verificable durante el diagnóstico formal de consultoría.
          </Text>
        </View>
        </View>

        <View style={styles.footer}>
          <Text>
            {COURSE_CONFIG.professor} · {COURSE_CONFIG.institution} · Laboratorio 02
          </Text>
          <Text>Página 3 de 3</Text>
        </View>
      </Page>
    </Document>
  );
};
