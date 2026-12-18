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
  {
    id: 'paralisis-paradigma',
    term: 'Parálisis de paradigma',
    definition:
      'Rigidez conceptual mediante la cual una organización o individuo continúa aplicando un modelo mental exitoso en el pasado a pesar de que las condiciones del entorno cambiaron.',
    consultingNote:
      'En consultoría es un concepto heurístico (no un constructo clínico) útil para detonar el cuestionamiento de rutinas; debe complementarse con evidencia de sesgos cognitivos e inercia organizacional.',
    sourceRef: 'Barker (1992); Kahneman (2011)',
  },
  {
    id: 'inercia-organizacional',
    term: 'Inercia organizacional',
    definition:
      'Tendencia estructural de las organizaciones a reproducir rutinas, reglas, asignaciones de recursos y arreglos de poder existentes, lo que desacelera su adaptación frente a cambios externos.',
    consultingNote:
      'Identifica si un supuesto se mantiene por incentivos, controles heredados, costos hundidos o costumbre operativa.',
    sourceRef: 'Hannan y Freeman (1984)',
  },
  {
    id: 'aprendizaje-doble-ciclo',
    term: 'Aprendizaje de doble ciclo',
    definition:
      'Proceso de aprendizaje organizacional que no solo corrige errores dentro de las reglas vigentes (ciclo simple), sino que cuestiona y modifica los supuestos, normas y políticas subyacentes.',
    consultingNote:
      'Base científica para pasar de resolver síntomas aislados a transformar paradigmas que limitan la competitividad.',
    sourceRef: 'Argyris y Schön (1978)',
  },
  {
    id: 'reingenieria-procesos',
    term: 'Reingeniería de procesos (BPR)',
    definition:
      'Rediseño radical y de extremo a extremo de los procesos clave de negocio para lograr mejoras sustanciales en desempeño (calidad, costo, tiempo y servicio), a diferencia de ajustes incrementales.',
    consultingNote:
      'Evalúa qué sucedería si el proceso se diseñara desde cero considerando capacidades digitales y necesidades actuales del cliente.',
    sourceRef: 'Hammer y Champy (1993); Milani y Lashkevich (2025)',
  },
  {
    id: 'geo',
    term: 'GEO (Generative Engine Optimization)',
    definition:
      'Evolución del SEO que optimiza la información y contenidos verificables de una organización (estructura semántica clara, datos concretos y fuentes autorizadas) para ser comprendidos, seleccionados y citados por motores de búsqueda generativos e IA.',
    consultingNote:
      'Transforma cómo la organización estructura su información detrás de escena para ganar visibilidad y credibilidad en ChatGPT, Gemini, Perplexity y AI Overviews.',
    sourceRef: 'Aggarwal et al. (2024)',
  },
  {
    id: 'sui',
    term: 'SUI (Search User Interface)',
    definition:
      'Interfaz de Usuario de Búsqueda que evoluciona desde cajas de búsqueda rígidas por palabras clave hacia experiencias conversacionales e híbridas basadas en intenciones, exploración no lineal y respuestas visuales dinámicas.',
    consultingNote:
      'Transforma cómo consulta y visualiza la información el cliente, reduciendo la carga cognitiva y facilitando su decisión.',
    sourceRef: 'Hearst (2009)',
  },
  {
    id: 'bioinformatica',
    term: 'Bioinformación y bioinformática',
    definition:
      'Disciplina que integra métodos computacionales, estadísticos e inteligencia artificial para analizar grandes volúmenes de datos biológicos y científicos, abriendo fronteras de innovación tecnológica.',
    consultingNote:
      'Úsala como lente de exploración diferenciando rigurosamente hallazgos científicos medidos de expectativas comerciales no validadas.',
    sourceRef: 'Luscombe, Greenbaum y Gerstein (2001)',
  },
  {
    id: 'valor-economico-potencial',
    term: 'Valor económico potencial',
    definition:
      'Estimación preliminar (ex ante) del beneficio monetario atribuible a una mejora esperada: Mejora estimada × Valor económico unitario × Periodo analizado.',
    consultingNote:
      'Distingue claramente entre reducción de costos, liberación de tiempo operativo e incremento de ingresos; no los contabilices dos veces ni los presentes como resultados garantizados.',
    sourceRef: 'Phillips y Phillips (2016); Boardman et al. (2018)',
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
  {
    id: 'argyris-schon-1978',
    citation:
      'Argyris, C., & Schön, D. A. (1978). Organizational Learning: A Theory of Action Perspective. Addison-Wesley.',
    topic: 'Aprendizaje de doble ciclo y cuestionamiento de supuestos',
  },
  {
    id: 'barker-1992',
    citation:
      'Barker, J. A. (1992). Future Edge: Discovering the New Paradigms of Success. William Morrow.',
    topic: 'Parálisis de paradigma y cambio de reglas competitivas',
  },
  {
    id: 'hannan-freeman-1984',
    citation:
      'Hannan, M. T., & Freeman, J. (1984). Structural Inertia and Organizational Change. American Sociological Review, 49(2), 149–164.',
    topic: 'Inercia organizacional y resistencia estructural',
  },
  {
    id: 'kahneman-2011',
    citation:
      'Kahneman, D. (2011). Thinking, Fast and Slow. Farrar, Straus and Giroux.',
    topic: 'Sesgos cognitivos en la toma de decisiones',
  },
  {
    id: 'hammer-champy-1993',
    citation:
      'Hammer, M., & Champy, J. (1993). Reengineering the Corporation: A Manifesto for Business Revolution. HarperBusiness.',
    topic: 'Reingeniería radical de procesos (BPR)',
  },
  {
    id: 'milani-lashkevich-2025',
    citation:
      'Milani, F., & Lashkevich, K. (2025). Business Process Reengineering and Redesign Perspectives in Contemporary Process Management. Business Process Management literature.',
    topic: 'Rediseño contemporáneo de procesos de extremo a extremo',
  },
  {
    id: 'aggarwal-2024',
    citation:
      'Aggarwal, P., Murahari, V., Rajpurohit, T., Kalyan, A., Narasimhan, K., & Deshpande, A. (2024). GEO: Generative Engine Optimization. Proceedings of the 30th ACM SIGKDD Conference on Knowledge Discovery and Data Mining.',
    topic: 'Optimización para motores generativos (GEO)',
  },
  {
    id: 'hearst-2009',
    citation:
      'Hearst, M. A. (2009). Search User Interfaces. Cambridge University Press.',
    topic: 'Diseño de interfaces de usuario de búsqueda (SUI)',
  },
  {
    id: 'luscombe-2001',
    citation:
      'Luscombe, N. M., Greenbaum, D., & Gerstein, M. (2001). What is bioinformatics? A proposed definition and overview of the field. Methods of Information in Medicine, 40(4), 346–358.',
    topic: 'Bioinformación y bioinformática computacional',
  },
];

export const DIDACTIC_METHODOLOGY_NOTE =
  'Nota metodológica sobre instrumentos didácticos: Las escalas de autoevaluación de 1 a 5 puntos, el umbral pedagógico de 3.5 en la matriz Productividad–Competitividad, la matriz de exposición Impacto × Probabilidad (1 a 25) y las ponderaciones de priorización (30% / 25% / 15% / 15% / 15%) son instrumentos diseñados específicamente con fines didácticos para estructurar el análisis inicial de consultoría en clase. Sus resultados son orientativos y deben contrastarse con datos y evidencia verificable de la organización.';
