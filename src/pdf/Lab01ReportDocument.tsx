import React from 'react';
import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { COURSE_CONFIG } from '../config/course';
import type { DossierRecord, TrendId } from '../types/dossier';
import { formatDateEsMx } from '../utils/formatters';
import {
  PdfExposureBarChart,
  PdfPositioningMatrix,
  PdfPrioritizationChart,
} from './PdfCharts';
import { ensurePdfFontsRegistered } from './registerFonts';

ensurePdfFontsRegistered();

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Source Sans 3',
    fontSize: 8.8,
    color: '#172B4D',
    backgroundColor: '#FFFFFF',
    paddingTop: 28,
    paddingBottom: 40,
    paddingHorizontal: 34,
    lineHeight: 1.32,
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
    fontSize: 8.5,
    fontWeight: 600,
    color: '#DCEAF5',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  headerTitle: {
    fontFamily: 'Barlow',
    fontSize: 14,
    fontWeight: 700,
    color: '#FFFFFF',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 8.8,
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
    marginBottom: 8,
  },
  metaCell: {
    width: '33.33%',
    paddingRight: 8,
    marginBottom: 3,
  },
  metaLabel: {
    fontSize: 7.5,
    fontWeight: 700,
    color: '#64748B',
    textTransform: 'uppercase',
  },
  metaValue: {
    fontSize: 9,
    fontWeight: 600,
    color: '#152B47',
  },
  sectionTitle: {
    fontFamily: 'Barlow',
    fontSize: 11,
    fontWeight: 700,
    color: '#152B47',
    borderBottomWidth: 1.5,
    borderBottomColor: '#28649B',
    paddingBottom: 2.5,
    marginTop: 7,
    marginBottom: 5,
  },
  subTitle: {
    fontFamily: 'Barlow',
    fontSize: 9.2,
    fontWeight: 700,
    color: '#28649B',
    marginTop: 4,
    marginBottom: 2,
  },
  card: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 4,
    padding: 7.5,
    marginBottom: 6,
    backgroundColor: '#FFFFFF',
  },
  softCard: {
    borderWidth: 1,
    borderColor: '#DCEAF5',
    borderRadius: 4,
    padding: 9,
    marginBottom: 8,
    backgroundColor: '#F8FAFC',
  },
  rowTwoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  colHalf: {
    width: '50%',
  },
  table: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 3,
    marginBottom: 8,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#152B47',
    color: '#FFFFFF',
    paddingVertical: 5,
    paddingHorizontal: 6,
    fontSize: 8,
    fontWeight: 700,
  },
  tableRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 4.5,
    paddingHorizontal: 6,
    fontSize: 8.2,
  },
  tableRowAlt: {
    backgroundColor: '#F8FAFC',
  },
  badgeSuccess: {
    color: '#16835F',
    fontWeight: 700,
  },
  badgeWarning: {
    color: '#D97706',
    fontWeight: 700,
  },
  badgeInfo: {
    color: '#28649B',
    fontWeight: 700,
  },
  footer: {
    position: 'absolute',
    bottom: 18,
    left: 38,
    right: 38,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 7.8,
    color: '#64748B',
  },
  warningNote: {
    borderLeftWidth: 3,
    borderLeftColor: '#D97706',
    backgroundColor: '#FFFBEB',
    padding: 7,
    fontSize: 8,
    color: '#172B4D',
    marginTop: 4,
  },
});

interface Lab01ReportDocumentProps {
  dossier: DossierRecord;
}

function resolveTrendLabel(
  trendId: TrendId | 'NONE' | '',
  dossier: DossierRecord,
  emptyLabel: string
): string {
  if (!trendId) return 'Sin especificar';
  if (trendId === 'NONE') return emptyLabel;
  return (
    dossier.labs.lab01.stage03.trends.find((t) => t.id === trendId)?.name ?? 'Sin especificar'
  );
}

const PageFooter: React.FC = () => (
  <View style={styles.footer} fixed>
    <Text>
      {COURSE_CONFIG.professor} · {COURSE_CONFIG.institution} · Laboratorio 01
    </Text>
    <Text
      render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`}
    />
  </View>
);

export const Lab01ReportDocument: React.FC<Lab01ReportDocumentProps> = ({ dossier }) => {
  const profile = dossier.organizationProfile;
  const lab01 = dossier.labs.lab01;
  const pos = lab01.calculated.positioning;
  const trendsCalc = lab01.calculated.trends;
  const prio = lab01.calculated.prioritization;
  const gaps = lab01.calculated.indicatorGaps;
  const selectedProblem = lab01.stage04.problems.find(
    (p) => p.id === lab01.stage05.selectedProblemId
  );

  const reportDate = formatDateEsMx(lab01.completedAt ?? dossier.updatedAt);

  return (
    <Document
      title={`Reporte Ejecutivo Laboratorio 01 — ${profile.organizationName || 'Organización'}`}
      author={profile.studentName || COURSE_CONFIG.appName}
      subject={COURSE_CONFIG.courseName}
    >
      {/* PÁGINA 1 — PERFIL ORGANIZACIONAL */}
      <Page size="LETTER" style={styles.page} wrap>
        <View style={styles.headerBanner}>
          <Text style={styles.headerInstitution}>
            {COURSE_CONFIG.institution} · {COURSE_CONFIG.program}
          </Text>
          <Text style={styles.headerTitle}>
            Laboratorio de Consultoría 01 — Identificación del Reto de Competitividad
          </Text>
          <Text style={styles.headerSubtitle}>{COURSE_CONFIG.courseName}</Text>
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>Estudiante</Text>
            <Text style={styles.metaValue}>{profile.studentName || 'Sin capturar'}</Text>
          </View>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>Organización analizada</Text>
            <Text style={styles.metaValue}>{profile.organizationName || 'Sin capturar'}</Text>
          </View>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>Fecha del reporte</Text>
            <Text style={styles.metaValue}>{reportDate}</Text>
          </View>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>Sector / Tipo</Text>
            <Text style={styles.metaValue}>
              {[profile.sector, profile.organizationType].filter(Boolean).join(' · ') || '—'}
            </Text>
          </View>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>Ubicación</Text>
            <Text style={styles.metaValue}>
              {[profile.city, profile.state].filter(Boolean).join(', ') || '—'}
            </Text>
          </View>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>Colaboradores</Text>
            <Text style={styles.metaValue}>{profile.collaboratorsRange || '—'}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle} minPresenceAhead={90}>
          1. Perfil organizacional y propuesta de valor
        </Text>
        <View style={styles.card}>
          <Text style={styles.subTitle}>Propuesta de valor</Text>
          <Text>{profile.valueProposal || 'Sin registrar.'}</Text>

          <View style={[styles.rowTwoCol, { marginTop: 6 }]}>
            <View style={styles.colHalf}>
              <Text style={styles.subTitle}>Principales productos o servicios</Text>
              <Text>{profile.productsServices || '—'}</Text>
            </View>
            <View style={styles.colHalf}>
              <Text style={styles.subTitle}>Principales clientes o usuarios</Text>
              <Text>{profile.customersUsers || '—'}</Text>
            </View>
          </View>

          <View style={[styles.rowTwoCol, { marginTop: 4 }]}>
            <View style={styles.colHalf}>
              <Text style={styles.subTitle}>Principales competidores</Text>
              <Text>{profile.competitors || '—'}</Text>
            </View>
            <View style={styles.colHalf}>
              <Text style={styles.subTitle}>Descripción general</Text>
              <Text>{profile.generalDescription || '—'}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle} minPresenceAhead={240}>
          2. Posición competitiva preliminar (Productividad vs. Competitividad)
        </Text>
        <View style={styles.card} wrap={false}>
          <View style={styles.rowTwoCol}>
            <View style={{ width: '54%' }}>
              <PdfPositioningMatrix
                productivity={pos.productivityAverage}
                competitiveness={pos.competitivenessAverage}
                organizationName={profile.organizationName}
              />
            </View>
            <View style={{ width: '46%', justifyContent: 'space-between' }}>
              <View style={styles.softCard}>
                <Text style={styles.metaLabel}>Promedio Productividad</Text>
                <Text style={{ fontFamily: 'Barlow', fontSize: 13, fontWeight: 700, color: '#152B47' }}>
                  {pos.productivityAverage !== null ? pos.productivityAverage.toFixed(2) : '—'}{' '}
                  <Text style={{ fontSize: 8, fontWeight: 400, color: '#64748B' }}>
                    ({pos.productivityEvaluatedCount}/5 criterios)
                  </Text>
                </Text>

                <Text style={[styles.metaLabel, { marginTop: 5 }]}>Promedio Competitividad</Text>
                <Text style={{ fontFamily: 'Barlow', fontSize: 13, fontWeight: 700, color: '#28649B' }}>
                  {pos.competitivenessAverage !== null ? pos.competitivenessAverage.toFixed(2) : '—'}{' '}
                  <Text style={{ fontSize: 8, fontWeight: 400, color: '#64748B' }}>
                    ({pos.competitivenessEvaluatedCount}/5 criterios)
                  </Text>
                </Text>

                <Text style={[styles.metaLabel, { marginTop: 5 }]}>Cuadrante preliminar</Text>
                <Text style={{ fontFamily: 'Barlow', fontSize: 10, fontWeight: 700, color: '#152B47' }}>
                  {pos.quadrant ?? 'Pendiente'}
                </Text>
              </View>

              <View>
                <Text style={styles.subTitle}>Interpretación preliminar</Text>
                <Text style={{ fontSize: 8.4 }}>{pos.interpretation}</Text>
              </View>
            </View>
          </View>

          <View style={[styles.rowTwoCol, { marginTop: 6 }]}>
            <View style={styles.colHalf}>
              <Text style={styles.metaLabel}>Justificación de Productividad</Text>
              <Text style={{ fontSize: 8.3 }}>{lab01.stage02.productivityJustification || '—'}</Text>
            </View>
            <View style={styles.colHalf}>
              <Text style={styles.metaLabel}>Justificación de Competitividad</Text>
              <Text style={{ fontSize: 8.3 }}>{lab01.stage02.competitivenessJustification || '—'}</Text>
            </View>
          </View>

          <View style={styles.warningNote}>
            <Text>
              Nota metodológica: Esta autoevaluación representa una percepción preliminar; sus resultados deben contrastarse con indicadores y evidencia organizacional.
            </Text>
          </View>
        </View>

        <PageFooter />
      </Page>

      {/* PÁGINA 2 — ANÁLISIS Y PRIORIZACIÓN */}
      <Page size="LETTER" style={styles.page} wrap>
        <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 4 }]} minPresenceAhead={90}>
          3. Análisis de tendencias del entorno (horizonte 24 meses)
        </Text>

        <View style={[styles.rowTwoCol, { gap: 8, marginBottom: 5, alignItems: 'flex-start' }]} wrap={false}>
          <View style={{ width: '55%' }}>
            <View style={[styles.table, { marginBottom: 0 }]}>
              <View style={[styles.tableHeader, { paddingVertical: 3, fontSize: 7.3 }]}>
                <Text style={{ width: '43%' }}>Tendencia</Text>
                <Text style={{ width: '9%', textAlign: 'center' }}>I</Text>
                <Text style={{ width: '9%', textAlign: 'center' }}>P</Text>
                <Text style={{ width: '14%', textAlign: 'center' }}>Exp.</Text>
                <Text style={{ width: '25%' }}>Tipo</Text>
              </View>
              {trendsCalc.sortedItems.map((t, idx) => (
                <View
                  key={t.id}
                  style={[
                    styles.tableRow,
                    { paddingVertical: 2.5, paddingHorizontal: 4, fontSize: 7.3 },
                    idx % 2 === 1 ? styles.tableRowAlt : {},
                  ]}
                >
                  <Text style={{ width: '43%', fontWeight: 600 }}>{t.name}</Text>
                  <Text style={{ width: '9%', textAlign: 'center' }}>{t.impact ?? '—'}</Text>
                  <Text style={{ width: '9%', textAlign: 'center' }}>{t.probability ?? '—'}</Text>
                  <Text style={{ width: '14%', textAlign: 'center', fontWeight: 700 }}>
                    {t.exposure ?? '—'}
                  </Text>
                  <Text style={{ width: '25%', textTransform: 'capitalize' }}>
                    {t.classification ?? '—'}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={[styles.card, { width: '45%', padding: 5, marginBottom: 0 }]}>
            <Text style={[styles.metaLabel, { fontSize: 6.8, marginBottom: 2 }]}>
              Exposición (Impacto × Probabilidad)
            </Text>
            <PdfExposureBarChart trends={trendsCalc.sortedItems} />
          </View>
        </View>

        <View style={[styles.softCard, { padding: 4.5, marginBottom: 3.5 }]} wrap={false}>
          <View style={styles.rowTwoCol}>
            <View style={styles.colHalf}>
              <Text style={styles.metaLabel}>Principal amenaza identificada</Text>
              <Text style={{ fontWeight: 700, color: '#152B47', fontSize: 7.8 }}>
                {resolveTrendLabel(
                  lab01.stage03.selectedMainThreat,
                  dossier,
                  'No se identificaron amenazas'
                )}
              </Text>
            </View>
            <View style={styles.colHalf}>
              <Text style={styles.metaLabel}>Principal oportunidad identificada</Text>
              <Text style={{ fontWeight: 700, color: '#152B47', fontSize: 7.8 }}>
                {resolveTrendLabel(
                  lab01.stage03.selectedMainOpportunity,
                  dossier,
                  'No se identificaron oportunidades'
                )}
              </Text>
            </View>
          </View>
          <Text style={[styles.metaLabel, { marginTop: 2 }]}>Impacto esperado en la organización</Text>
          <Text style={{ fontSize: 7.5 }}>{lab01.stage03.impactExplanation || '—'}</Text>
        </View>

        <Text style={[styles.sectionTitle, { marginTop: 3.5, marginBottom: 3 }]} minPresenceAhead={90}>
          4. Problemas organizacionales identificados
        </Text>
        {lab01.stage04.problems.map((p, idx) => (
          <View key={p.id} style={[styles.card, { padding: 4, marginBottom: 2.8 }]} wrap={false}>
            <Text style={{ fontFamily: 'Barlow', fontSize: 8.2, fontWeight: 700, color: '#152B47' }}>
              0{idx + 1}. {p.name || 'Sin nombre'} ({p.area || 'Área sin definir'})
            </Text>
            <Text style={{ fontSize: 7.3, marginTop: 0.8 }}>{p.description || '—'}</Text>
            <View style={[styles.rowTwoCol, { marginTop: 1.2 }]}>
              <View style={styles.colHalf}>
                <Text style={{ fontSize: 7.1 }}>
                  <Text style={styles.badgeInfo}>Síntoma (hecho): </Text>
                  {p.symptom || '—'}
                </Text>
                <Text style={{ fontSize: 7.1, marginTop: 0.8 }}>
                  <Text style={{ fontWeight: 700 }}>Consecuencia: </Text>
                  {p.consequence || '—'}
                </Text>
              </View>
              <View style={styles.colHalf}>
                <Text style={{ fontSize: 7.1 }}>
                  <Text style={styles.badgeWarning}>Posible causa (hipótesis): </Text>
                  {p.possibleCause || '—'}
                </Text>
                <Text style={{ fontSize: 7.1, marginTop: 0.8 }}>
                  <Text style={styles.badgeSuccess}>
                    Evidencia ({p.evidenceStatus}):{' '}
                  </Text>
                  {p.evidence || '—'}
                </Text>
              </View>
            </View>
          </View>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: 3.5, marginBottom: 3 }]} minPresenceAhead={90}>
          5. Matriz de priorización y selección del reto
        </Text>
        {/* Combinar Tabla de Priorización y Gráfica en un bloque único para que Página 2 cierre exactamente con los 3 retos y su selección */}
        <View style={[styles.card, { padding: 4, marginBottom: 0 }]} wrap={false}>
          <View style={[styles.table, { marginBottom: 3 }]}>
            <View style={[styles.tableHeader, { paddingVertical: 2.5, fontSize: 7.2 }]}>
              <Text style={{ width: '34%' }}>Problema</Text>
              <Text style={{ width: '10%', textAlign: 'center' }}>Comp. 30%</Text>
              <Text style={{ width: '10%', textAlign: 'center' }}>Econ. 25%</Text>
              <Text style={{ width: '10%', textAlign: 'center' }}>Urg. 15%</Text>
              <Text style={{ width: '10%', textAlign: 'center' }}>Viab. 15%</Text>
              <Text style={{ width: '10%', textAlign: 'center' }}>Info. 15%</Text>
              <Text style={{ width: '16%', textAlign: 'center' }}>Puntaje / Rank</Text>
            </View>
            {prio.rows.map((r, idx) => (
              <View
                key={r.problemId}
                style={[
                  styles.tableRow,
                  { paddingVertical: 2, fontSize: 7.3 },
                  idx % 2 === 1 ? styles.tableRowAlt : {},
                ]}
              >
                <Text style={{ width: '34%', fontWeight: 600 }}>{r.problemName}</Text>
                <Text style={{ width: '10%', textAlign: 'center' }}>{r.scores.competitiveness ?? '—'}</Text>
                <Text style={{ width: '10%', textAlign: 'center' }}>{r.scores.economic ?? '—'}</Text>
                <Text style={{ width: '10%', textAlign: 'center' }}>{r.scores.urgency ?? '—'}</Text>
                <Text style={{ width: '10%', textAlign: 'center' }}>{r.scores.feasibility ?? '—'}</Text>
                <Text style={{ width: '10%', textAlign: 'center' }}>{r.scores.information ?? '—'}</Text>
                <Text style={{ width: '16%', textAlign: 'center', fontWeight: 700 }}>
                  {r.weightedScore !== null ? `${r.weightedScore.toFixed(2)} (#${r.rank ?? '—'})` : '—'}
                </Text>
              </View>
            ))}
          </View>
          <PdfPrioritizationChart rows={prio.rows} />
          <View style={{ marginTop: 2, borderTopWidth: 1, borderTopColor: '#E2E8F0', paddingTop: 2 }}>
            <Text style={{ fontSize: 7.4 }}>
              <Text style={{ fontWeight: 700, color: '#152B47' }}>Problema seleccionado: </Text>
              {selectedProblem?.name || 'Sin seleccionar'}
            </Text>
            <Text style={{ fontSize: 7.2, marginTop: 0.8 }}>
              <Text style={{ fontWeight: 700, color: '#152B47' }}>Justificación de la selección: </Text>
              {lab01.stage05.selectionJustification || '—'}
            </Text>
          </View>
        </View>

        <PageFooter />
      </Page>

      {/* PÁGINA 3 — RETO DE CONSULTORÍA */}
      <Page size="LETTER" style={styles.page} wrap>
        <Text style={[styles.sectionTitle, { marginTop: 0 }]} minPresenceAhead={90}>
          6. Planteamiento ejecutivo del reto de consultoría
        </Text>
        <View style={styles.softCard}>
          <Text style={{ fontSize: 9.2, lineHeight: 1.45 }}>
            {lab01.stage06.executiveStatement || 'Sin planteamiento ejecutivo registrado.'}
          </Text>
        </View>

        <Text style={styles.sectionTitle} minPresenceAhead={90}>
          7. Indicadores preliminares de diagnóstico
        </Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={{ width: '24%' }}>Indicador y fórmula</Text>
            <Text style={{ width: '14%' }}>Valor actual</Text>
            <Text style={{ width: '14%' }}>Meta</Text>
            <Text style={{ width: '24%' }}>Brecha / plan de obtención</Text>
            <Text style={{ width: '24%' }}>Fuente, frecuencia y resp.</Text>
          </View>
          {lab01.stage06.indicators.map((ind, idx) => {
            const gap = gaps[idx];
            const targetText =
              ind.direction === 'mantener_intervalo'
                ? ind.targetMin !== null && ind.targetMax !== null
                  ? `${ind.targetMin} a ${ind.targetMax} ${ind.unit}`
                  : '—'
                : ind.targetValue !== null
                  ? `${ind.targetValue} ${ind.unit}`
                  : '—';

            const currentText = ind.isCurrentValuePending
              ? 'Pendiente de determinar'
              : ind.currentValue !== null
                ? `${ind.currentValue} ${ind.unit}`
                : '—';

            return (
              <View
                key={ind.id}
                style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}
                wrap={false}
              >
                <View style={{ width: '24%', paddingRight: 4 }}>
                  <Text style={{ fontWeight: 700, color: '#152B47' }}>
                    {ind.name || `Indicador ${idx + 1}`}
                  </Text>
                  <Text style={{ fontSize: 7.5, color: '#64748B', marginTop: 1 }}>
                    Fórmula: {ind.formula || '—'}
                  </Text>
                </View>
                <Text style={{ width: '14%', paddingRight: 4 }}>{currentText}</Text>
                <View style={{ width: '14%', paddingRight: 4 }}>
                  <Text>{targetText}</Text>
                  <Text style={{ fontSize: 7.2, color: '#64748B' }}>({gap?.directionLabel})</Text>
                </View>
                <View style={{ width: '24%', paddingRight: 4 }}>
                  <Text>{gap?.label || '—'}</Text>
                  {ind.isCurrentValuePending && ind.howToObtain && (
                    <Text style={{ fontSize: 7.4, color: '#D97706', marginTop: 2 }}>
                      Obtención: {ind.howToObtain}
                    </Text>
                  )}
                </View>
                <View style={{ width: '24%' }}>
                  <Text>{ind.source || '—'}</Text>
                  <Text style={{ fontSize: 7.5, color: '#64748B' }}>
                    Frec.: {ind.frequency || '—'}
                  </Text>
                  <Text style={{ fontSize: 7.5, color: '#64748B' }}>
                    Resp.: {ind.responsible || '—'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionTitle} minPresenceAhead={90}>
          8. Información pendiente y próximos pasos del diagnóstico
        </Text>
        <View style={styles.card} wrap={false}>
          <Text style={styles.subTitle}>Información requerida antes de proponer una intervención</Text>
          <Text>{lab01.stage06.reflectionPendingInfo || '—'}</Text>

          <Text style={styles.subTitle}>Evidencias pendientes registradas en problemas</Text>
          {lab01.stage04.problems.some((p) => p.evidenceStatus === 'pendiente') ? (
            lab01.stage04.problems
              .filter((p) => p.evidenceStatus === 'pendiente')
              .map((p) => (
                <Text key={p.id} style={{ fontSize: 8.4, marginTop: 2 }}>
                  • {p.name || p.id}: {p.evidence || 'Evidencia pendiente por especificar'}
                </Text>
              ))
          ) : (
            <Text style={{ fontSize: 8.4 }}>
              Todos los problemas cuentan con evidencia preliminar identificada.
            </Text>
          )}
        </View>

        <Text style={styles.sectionTitle} minPresenceAhead={90}>
          9. Reflexión final y conclusiones del estudiante
        </Text>
        <View style={styles.card}>
          <Text style={styles.subTitle}>Aprendizaje sobre la competitividad de la organización</Text>
          <Text>{lab01.stage06.reflectionLearning || '—'}</Text>
        </View>

        <PageFooter />
      </Page>
    </Document>
  );
};
