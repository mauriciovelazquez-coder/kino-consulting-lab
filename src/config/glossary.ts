export interface GlossaryEntry {
  id: string;
  term: string;
  definition: string;
  consultingNote: string;
  sourceRef: string;
}

export interface BibliographicReference {
  id: string;
  citation: string;
  topic: string;
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'competencia',
    term: 'Competencia',
    definition:
      'Rivalidad entre organizaciones que ofrecen productos o servicios equivalentes o sustitutos para satisfacer necesidades similares en un mismo mercado o segmento de usuarios.',
    consultingNote:
      'En el diagnóstico identifica competidores directos, sustitutos y nuevos entrantes que presionan precios, calidad o tiempos de entrega.',
    sourceRef: 'Porter (1985; 2008)',
  },
  {
    id: 'productividad',
    term: 'Productividad',
    definition:
      'Relación entre la cantidad y calidad de bienes o servicios producidos y los recursos utilizados (tiempo, capital humano, insumos, tecnología y costos) para generarlos.',
    consultingNote:
      'Aumentar la productividad implica producir más o mejor valor consumiendo menos recursos, reduciendo reprocesos, tiempos muertos y fallas operativas.',
    sourceRef: 'Prokopenko / OIT (1989); OECD (2001)',
  },
  {
    id: 'competitividad',
    term: 'Competitividad',
    definition:
      'Capacidad sostenida de una organización para crear, entregar y capturar valor superior frente a sus competidores, manteniendo rentabilidad o cumplimiento de misión y adaptándose a los cambios del entorno.',
    consultingNote:
      'Combina eficiencia interna (productividad) con diferenciación, preferencia del cliente e innovación en el mercado.',
    sourceRef: 'Porter (1985; 1990)',
  },
  {
    id: 'ventaja-competitiva',
    term: 'Ventaja competitiva',
    definition:
      'Atributo o conjunto de capacidades difíciles de imitar que permiten a una organización desempeñarse de manera superior a sus rivales, ya sea mediante liderazgo en costos o diferenciación valorada por el cliente.',
    consultingNote:
      'Debe traducirse en beneficios observables por el cliente o usuario y en desempeño económico o institucional sostenible.',
    sourceRef: 'Porter (1985)',
  },
  {
    id: 'propuesta-valor',
    term: 'Propuesta de valor',
    definition:
      'Conjunto específico de beneficios funcionales, económicos o de servicio que una organización promete entregar a un segmento de clientes o usuarios para resolver un problema o satisfacer una necesidad.',
    consultingNote:
      'En consultoría se expresa con precisión en una síntesis breve (qué ofrece, a quién, con qué atributo diferencial).',
    sourceRef: 'Osterwalder, Pigneur, Bernarda y Smith (2014)',
  },
  {
    id: 'indicador',
    term: 'Indicador',
    definition:
      'Medida cuantitativa o cualitativa verificable que permite observar el estado, la evolución y el desempeño de un proceso, problema o resultado organizacional.',
    consultingNote:
      'Todo indicador preliminar requiere fórmula explícita, unidad de medida, fuente de información, frecuencia y responsable.',
    sourceRef: 'Kaplan y Norton (1996)',
  },
  {
    id: 'linea-base',
    term: 'Línea base',
    definition:
      'Valor inicial documentado de un indicador antes de iniciar una intervención de consultoría, utilizado como punto de referencia objetivo para medir el cambio.',
    consultingNote:
      'Si aún no existe medición confiable al momento del diagnóstico, debe declararse como pendiente y definirse cómo se recabará.',
    sourceRef: 'Phillips y Phillips (2016); Kubr (2002)',
  },
  {
    id: 'meta',
    term: 'Meta',
    definition:
      'Nivel de desempeño específico, medible y acotado en el tiempo que la organización aspira alcanzar tras ejecutar una intervención sobre el problema prioritario.',
    consultingNote:
      'La diferencia entre la línea base y la meta define la brecha de mejora esperada.',
    sourceRef: 'Kaplan y Norton (1996)',
  },
  {
    id: 'sintoma',
    term: 'Síntoma',
    definition:
      'Manifestación visible, queja recurrente o señal operativa que evidencia que algo no funciona adecuadamente en la organización, sin constituir por sí misma la raíz del problema.',
    consultingNote:
      'Ejemplo: incremento en devoluciones o retrasos en respuesta; sirve para detectar el problema pero no basta para diseñar la solución.',
    sourceRef: 'Kubr (2002)',
  },
  {
    id: 'causa',
    term: 'Causa',
    definition:
      'Factor organizacional, operativo, tecnológico o humano que origina o sostiene un problema. En etapas iniciales se formula como hipótesis sujeta a comprobación empírica.',
    consultingNote:
      'Diferenciar siempre una causa comprobada con evidencia de una hipótesis preliminar pendiente de verificar.',
    sourceRef: 'Kubr (2002); Block (2011)',
  },
  {
    id: 'consecuencia',
    term: 'Consecuencia',
    definition:
      'Impacto económico, operativo, comercial o humano que el problema genera sobre los resultados de la organización si no es atendido.',
    consultingNote:
      'Permite dimensionar por qué el problema merece prioridad de consultoría frente a otros.',
    sourceRef: 'Kubr (2002)',
  },
  {
    id: 'diagnostico',
    term: 'Diagnóstico',
    definition:
      'Fase sistemática del proceso de consultoría en la que se recopila y analiza evidencia para comprender la situación actual, confirmar causas raíz y delimitar el alcance de la intervención.',
    consultingNote:
      'El Laboratorio 01 prepara el planteamiento y los indicadores preliminares para iniciar el diagnóstico formal.',
    sourceRef: 'Kubr (2002); Block (2011)',
  },
  {
    id: 'intervencion',
    term: 'Intervención',
    definition:
      'Conjunto estructurado de acciones, rediseños de proceso, cambios organizacionales o soluciones implementadas de manera deliberada para resolver un problema diagnosticado.',
    consultingNote:
      'No debe elegirse antes de diagnosticar la causa raíz ni sin evaluar su factibilidad y costo-beneficio.',
    sourceRef: 'Block (2011); Cummings y Worley (2014)',
  },
  {
    id: 'evidencia',
    term: 'Evidencia',
    definition:
      'Registro verificable (datos de sistemas, bitácoras, estados financieros, encuestas, observaciones estructuradas o documentos) que respalda un hecho más allá de percepciones personales.',
    consultingNote:
      'Toda autoevaluación inicial es una percepción preliminar que debe contrastarse con evidencia organizacional.',
    sourceRef: 'Kubr (2002)',
  },
  {
    id: 'costo-beneficio',
    term: 'Costo-beneficio',
    definition:
      'Análisis comparativo entre los recursos totales que requiere diseñar e implementar una alternativa de intervención y los beneficios económicos u operativos cuantificables que generará.',
    consultingNote:
      'Se profundizará en las sesiones siguientes para seleccionar la alternativa más conveniente en la Entrega 2.',
    sourceRef: 'Boardman et al. (2018); Phillips y Phillips (2016)',
  },
  {
    id: 'roi',
    term: 'Retorno sobre la inversión',
    definition:
      'Razón porcentual que mide el beneficio neto obtenido de una intervención en relación con su costo total: ROI (%) = [(Beneficios netos de la intervención) / Costo de la intervención] × 100.',
    consultingNote:
      'Requiere aislar el efecto atribuible a la intervención y convertir las mejoras operativas en valor monetario defendible.',
    sourceRef: 'Phillips y Phillips (2016)',
  },
];

export const BIBLIOGRAPHIC_REFERENCES: BibliographicReference[] = [
  {
    id: 'porter-1985',
    citation: 'Porter, M. E. (1985). Competitive Advantage: Creating and Sustaining Superior Performance. Free Press.',
    topic: 'Ventaja competitiva y cadena de valor',
  },
  {
    id: 'porter-2008',
    citation:
      'Porter, M. E. (2008). The Five Competitive Forces That Shape Strategy. Harvard Business Review, 86(1), 78–93.',
    topic: 'Competencia y análisis del entorno competitivo',
  },
  {
    id: 'osterwalder-2014',
    citation:
      'Osterwalder, A., Pigneur, Y., Bernarda, G., & Smith, A. (2014). Value Proposition Design. John Wiley & Sons.',
    topic: 'Diseño de propuesta de valor',
  },
  {
    id: 'kubr-2002',
    citation:
      'Kubr, M. (Ed.). (2002). Management Consulting: A Guide to the Profession (4th ed.). International Labour Office (ILO).',
    topic: 'Proceso de consultoría, diagnóstico y definición de problemas',
  },
  {
    id: 'block-2011',
    citation:
      'Block, P. (2011). Flawless Consulting: A Guide to Getting Your Expertise Used (3rd ed.). Pfeiffer / Wiley.',
    topic: 'Rol del consultor, diagnóstico e intervención',
  },
  {
    id: 'prokopenko-1989',
    citation:
      'Prokopenko, J. (1989). La gestión de la productividad: Manual práctico. Oficina Internacional del Trabajo (OIT).',
    topic: 'Productividad organizacional y factores de desempeño',
  },
  {
    id: 'kaplan-norton-1996',
    citation:
      'Kaplan, R. S., & Norton, D. P. (1996). The Balanced Scorecard: Translating Strategy into Action. Harvard Business School Press.',
    topic: 'Indicadores, metas y alineación estratégica',
  },
  {
    id: 'phillips-2016',
    citation:
      'Phillips, J. J., & Phillips, P. P. (2016). Handbook of Training Evaluation and Measurement Methods (4th ed.). Routledge.',
    topic: 'Línea base, costo-beneficio y Retorno sobre la Inversión (ROI)',
  },
  {
    id: 'cummings-worley-2014',
    citation:
      'Cummings, T. G., & Worley, C. G. (2014). Organization Development and Change (10th ed.). Cengage Learning.',
    topic: 'Diagnóstico e intervención en cambio organizacional',
  },
  {
    id: 'boardman-2018',
    citation:
      'Boardman, A. E., Greenberg, D. H., Vining, A. R., & Weimer, D. L. (2018). Cost-Benefit Analysis: Concepts and Practice (5th ed.). Cambridge University Press.',
    topic: 'Evaluación económica y análisis costo-beneficio',
  },
];

export const DIDACTIC_METHODOLOGY_NOTE =
  'Nota metodológica sobre instrumentos didácticos: Las escalas de autoevaluación de 1 a 5 puntos, el umbral pedagógico de 3.5 en la matriz Productividad–Competitividad, la matriz de exposición Impacto × Probabilidad (1 a 25) y las ponderaciones de priorización (30% / 25% / 15% / 15% / 15%) son instrumentos diseñados específicamente con fines didácticos para estructurar el análisis inicial de consultoría en clase. Sus resultados son orientativos y deben contrastarse con datos y evidencia verificable de la organización.';
