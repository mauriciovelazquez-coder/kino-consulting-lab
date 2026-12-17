import type { Lab01Data, OrganizationProfile } from '../types/dossier';
import { countWords } from '../utils/formatters';
import { calculateIndicatorGap, calculatePositioning, calculatePrioritization, calculateTrendsAnalysis } from './calculations';

export interface RuleFeedbackItem {
  level: 'success' | 'info' | 'warning';
  title: string;
  message: string;
}

const SOLUTION_ABSENCE_PATTERNS = [
  /\bno\s+tenemos\b/i,
  /\bno\s+contamos\s+con\b/i,
  /\bfalta\s+(un|una|de)\s+(sistema|software|erp|crm|inteligencia\s+artificial|herramienta|tecnolog[ií]a)\b/i,
  /\bno\s+hay\s+(sistema|software|erp|crm|ia)\b/i,
  /\bnecesitamos\s+comprar\b/i,
];

export function getStage01Feedback(profile: OrganizationProfile): RuleFeedbackItem[] {
  const items: RuleFeedbackItem[] = [];
  const words = countWords(profile.valueProposal);

  if (!profile.valueProposal.trim()) {
    items.push({
      level: 'info',
      title: 'Propuesta de valor pendiente',
      message: 'Resume en máximo 60 palabras qué valor diferencial entrega la organización a sus clientes o usuarios.',
    });
  } else if (words > 60) {
    items.push({
      level: 'warning',
      title: `Exceso de extensión (${words}/60 palabras)`,
      message: 'Sintetiza la propuesta de valor a 60 palabras o menos para mantener foco estratégico y claridad ejecutiva.',
    });
  } else if (words < 10) {
    items.push({
      level: 'warning',
      title: 'Propuesta demasiado breve',
      message: 'Incluye a quién atiende la organización, qué ofrece y qué la distingue frente a sus competidores.',
    });
  } else {
    items.push({
      level: 'success',
      title: `Propuesta de valor concisa (${words}/60 palabras)`,
      message: 'La extensión es adecuada para alinear el diagnóstico competitivo de las siguientes etapas.',
    });
  }

  if (profile.competitors.trim().length > 0 && profile.customersUsers.trim().length > 0) {
    items.push({
      level: 'success',
      title: 'Contexto de mercado identificado',
      message: 'Conocer clientes y competidores permitirá contrastar la percepción interna de competitividad en la Etapa 02.',
    });
  }

  return items;
}

export function getStage02Feedback(lab01: Lab01Data): RuleFeedbackItem[] {
  const items: RuleFeedbackItem[] = [];
  const pos = calculatePositioning(lab01.stage02.criteria);

  if (!pos.isValidForClassification) {
    items.push({
      level: 'info',
      title: 'Evaluación en curso',
      message: `Criterios numéricos válidos: Productividad ${pos.productivityEvaluatedCount}/5, Competitividad ${pos.competitivenessEvaluatedCount}/5. Se requieren al menos 3 por dimensión.`,
    });
    return items;
  }

  if (pos.quadrant) {
    items.push({
      level: pos.quadrant === 'Excelencia competitiva' ? 'success' : 'warning',
      title: `Cuadrante preliminar: ${pos.quadrant}`,
      message: `${pos.interpretation} ${pos.preliminaryRecommendation}`,
    });
  }

  const gap = Math.abs((pos.productivityAverage ?? 0) - (pos.competitivenessAverage ?? 0));
  if (gap >= 1.2) {
    items.push({
      level: 'info',
      title: 'Brecha relevante entre dimensiones',
      message:
        'Existe una diferencia amplia entre eficiencia interna y desempeño de mercado. Verifica en la Etapa 04 qué problemas explican esta asimetría.',
    });
  }

  return items;
}

export function getStage03Feedback(lab01: Lab01Data): RuleFeedbackItem[] {
  const items: RuleFeedbackItem[] = [];
  const trends = calculateTrendsAnalysis(lab01.stage03.trends);
  const completedCount = trends.items.filter((t) => t.exposure !== null && t.classification !== null).length;

  if (completedCount < 6) {
    items.push({
      level: 'info',
      title: `Evaluación de tendencias (${completedCount}/6 completas)`,
      message: 'Completa impacto, probabilidad y clasificación de las seis tendencias en un horizonte de 24 meses.',
    });
    return items;
  }

  const highOrVeryHigh = trends.items.filter((t) => (t.exposure ?? 0) >= 11).length;
  items.push({
    level: highOrVeryHigh >= 3 ? 'warning' : 'success',
    title: `${highOrVeryHigh} tendencia(s) con exposición Alta o Muy alta`,
    message:
      highOrVeryHigh >= 3
        ? 'El entorno presenta alta presión externa en los próximos 24 meses. Vincula estas fuerzas con los problemas organizacionales en la Etapa 04.'
        : 'La exposición externa luce acotada; asegúrate de justificar por qué las tendencias elegidas tienen ese nivel de impacto y probabilidad.',
  });

  if (trends.topThreatIds.length > 1) {
    items.push({
      level: 'info',
      title: 'Empate en principal amenaza',
      message: 'Varias amenazas comparten la exposición máxima. Selecciona la que represente mayor riesgo inmediato para la organización.',
    });
  }

  if (trends.topOpportunityIds.length > 1) {
    items.push({
      level: 'info',
      title: 'Empate en principal oportunidad',
      message: 'Varias oportunidades comparten la exposición máxima. Determina cuál es más aprovechable con las capacidades actuales.',
    });
  }

  return items;
}

export function getStage04Feedback(lab01: Lab01Data): RuleFeedbackItem[] {
  const items: RuleFeedbackItem[] = [];
  const problems = lab01.stage04.problems;

  problems.forEach((p, idx) => {
    const combined = `${p.name} ${p.description}`;
    if (SOLUTION_ABSENCE_PATTERNS.some((pattern) => pattern.test(combined))) {
      items.push({
        level: 'warning',
        title: `Problema ${idx + 1}: posible confusión con ausencia de solución`,
        message:
          'Evita redactar el problema como "no tenemos un sistema o tecnología". Reformúlalo como una brecha observable de desempeño (tiempos, errores, costos, pérdidas o insatisfacción).',
      });
    }
  });

  const uniqueAreas = new Set(
    problems.map((p) => p.area.trim().toLowerCase()).filter((a) => a.length > 0)
  );
  if (problems.every((p) => p.area.trim().length > 0) && uniqueAreas.size === 1) {
    items.push({
      level: 'info',
      title: 'Perspectiva concentrada en una sola área',
      message:
        'Los tres problemas pertenecen a la misma área. Confirma que estás evaluando a toda la organización y no limitando el proyecto únicamente a tu departamento.',
    });
  } else if (uniqueAreas.size >= 2) {
    items.push({
      level: 'success',
      title: 'Visión organizacional transversal',
      message: `Has identificado problemas en ${uniqueAreas.size} áreas distintas, favoreciendo un análisis sistémico de la competitividad.`,
    });
  }

  return items;
}

export function getStage05Feedback(lab01: Lab01Data): RuleFeedbackItem[] {
  const items: RuleFeedbackItem[] = [];
  const prio = calculatePrioritization(lab01.stage04.problems, lab01.stage05.scoresByProblem);
  const completedRows = prio.rows.filter((r) => r.isComplete);

  if (completedRows.length < 3) {
    items.push({
      level: 'info',
      title: `Matriz en proceso (${completedRows.length}/3 problemas evaluados)`,
      message: 'Asigna calificación de 1 a 5 en los cinco criterios para obtener el ranking ponderado automático.',
    });
    return items;
  }

  if (prio.hasTieAtTop) {
    items.push({
      level: 'warning',
      title: 'Empate en la primera posición del ranking',
      message:
        'Dos o más problemas obtuvieron el mismo puntaje ponderado máximo. Se conserva el empate; argumenta en la justificación por qué eliges uno de ellos como reto principal.',
    });
  } else if (lab01.stage05.selectedProblemId) {
    const isTop = prio.recommendedIds.includes(lab01.stage05.selectedProblemId);
    items.push({
      level: isTop ? 'success' : 'info',
      title: isTop ? 'Coincidencia con el problema recomendado' : 'Selección distinta al mayor puntaje',
      message: isTop
        ? 'Tu elección coincide con la mayor puntuación ponderada. Refuerza la justificación vinculándola con los hallazgos de las etapas previas.'
        : 'Has elegido un problema diferente al primero del ranking. Es válido en consultoría siempre que expliques con rigor las razones estratégicas o de viabilidad.',
    });
  }

  return items;
}

export function getStage06Feedback(lab01: Lab01Data): RuleFeedbackItem[] {
  const items: RuleFeedbackItem[] = [];
  const pendingCount = lab01.stage06.indicators.filter((i) => i.isCurrentValuePending).length;
  const zeroCount = lab01.stage06.indicators.filter(
    (i) => !i.isCurrentValuePending && i.currentValue === 0
  ).length;

  if (pendingCount > 0) {
    items.push({
      level: 'info',
      title: `${pendingCount} indicador(es) con línea base pendiente`,
      message:
        'Es metodológicamente correcto marcar un dato como pendiente en lugar de inventarlo. Asegúrate de detallar cómo y con quién se recopilará.',
    });
  }

  if (zeroCount > 0) {
    items.push({
      level: 'info',
      title: 'Línea base en cero detectada',
      message:
        'Para indicadores con valor inicial igual a 0, se muestra únicamente la brecha absoluta para evitar divisiones entre cero.',
    });
  }

  const gapResults = lab01.stage06.indicators.map(calculateIndicatorGap);
  if (gapResults.every((g) => g.status !== 'incomplete')) {
    items.push({
      level: 'success',
      title: 'Indicadores listos para diagnóstico',
      message: 'Los tres indicadores cuentan con definición, fórmula y mecanismo de seguimiento.',
    });
  }

  const words = countWords(lab01.stage06.executiveStatement);
  if (words > 150) {
    items.push({
      level: 'warning',
      title: `Planteamiento ejecutivo excedido (${words}/150 palabras)`,
      message: 'Reduce el planteamiento ejecutivo a un máximo de 150 palabras conservando organización, problema, magnitud, consecuencias, hipótesis y propósito.',
    });
  }

  return items;
}
