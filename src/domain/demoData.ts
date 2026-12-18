import type { DossierRecord } from '../types/dossier';
import { recalculateDossier } from './calculations';
import { CURRENT_SCHEMA_VERSION } from './migrations';

/**
 * Expediente de demostración 100% ficticio (organización educativa ficticia)
 * completamente separado del expediente real del estudiante.
 */
export function createDemoDossier(): DossierRecord {
  const now = new Date().toISOString();
  const raw: DossierRecord = {
    id: 'demo',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    projectTitle: 'Diagnóstico de Competitividad — Instituto Tecnológico del Desierto (Demo)',
    createdAt: now,
    updatedAt: now,
    completedLabIds: ['lab-01', 'lab-02'],
    organizationProfile: {
      studentName: 'Sofía Mendoza Morales (Demo)',
      organizationName: 'Instituto Tecnológico del Desierto, A.C.',
      sector: 'Educación superior privada',
      organizationType: 'Institución educativa',
      city: 'Hermosillo',
      state: 'Sonora',
      collaboratorsRange: '51 a 250',
      productsServices:
        'Licenciaturas ejecutivas, programas de posgrado semipresenciales y educación continua vinculada a empresas regionales.',
      customersUsers:
        'Estudiantes adultos trabajadores, egresados de preparatoria y empresas que capacitan a sus mandos medios.',
      competitors:
        'Universidades privadas locales, programas 100% en línea nacionales y centros de capacitación técnica.',
      valueProposal:
        'Una universidad privada que ofrece formación profesional orientada al mercado laboral regional, mediante programas flexibles, atención personalizada y vinculación empresarial.',
      generalDescription:
        'Institución educativa ficticia de tamaño mediano enfocada en la formación profesional y de posgrado en el noroeste del país, con tres planteles urbanos y operación académica híbrida.',
    },
    labs: {
      lab01: {
        currentStage: 7,
        completed: true,
        completedAt: now,
        timerSecondsElapsed: 1480,
        stage01: {
          confirmed: true,
        },
        stage02: {
          criteria: {
            prod_resources: 3,
            prod_processes: 2,
            prod_technology: 2,
            prod_timeCost: 3,
            prod_errorReduction: 2,
            comp_differentiation: 4,
            comp_attraction: 4,
            comp_retention: 4,
            comp_adaptation: 4,
            comp_innovation: 4,
          },
          productivityJustification:
            'Existen capturas manuales duplicadas entre admisiones y control escolar, lo que retrasa trámites, eleva retrabajos administrativos y subutiliza la plataforma académica actual.',
          competitivenessJustification:
            'La institución mantiene buena reputación en vinculación empresarial y satisfacción en aula, logrando atraer aspirantes por recomendación y horarios flexibles.',
        },
        stage03: {
          trends: [
            {
              id: 'ia_automatizacion',
              name: 'Inteligencia artificial y automatización',
              impact: 5,
              probability: 4,
              classification: 'ambas',
              comment: 'Permite automatizar seguimiento de aspirantes y personalizar tutorías, pero exige reconversión docente.',
            },
            {
              id: 'cadenas_globales',
              name: 'Cadenas globales de valor',
              impact: 3,
              probability: 3,
              classification: 'oportunidad',
              comment: 'Demanda de talento bilingüe y certificaciones técnicas por relocalización industrial.',
            },
            {
              id: 'mercado_laboral',
              name: 'Transformación del mercado laboral',
              impact: 4,
              probability: 5,
              classification: 'ambas',
              comment: 'Mayor preferencia por microcredenciales cortas frente a programas tradicionales largos.',
            },
            {
              id: 'sostenibilidad',
              name: 'Sostenibilidad y economía circular',
              impact: 2,
              probability: 3,
              classification: 'oportunidad',
              comment: 'Oportunidad de integrar módulos de gestión sostenible en programas de posgrado.',
            },
            {
              id: 'economia_datos',
              name: 'Economía de los datos',
              impact: 4,
              probability: 4,
              classification: 'amenaza',
              comment: 'Competidores digitales usan analítica predictiva para captar prospectos con menor costo.',
            },
            {
              id: 'nuevo_consumidor',
              name: 'Nuevo consumidor',
              impact: 5,
              probability: 4,
              classification: 'amenaza',
              comment: 'El aspirante actual espera respuesta inmediata en canales digitales y trámites sin fricción.',
            },
          ],
          selectedMainThreat: 'nuevo_consumidor',
          selectedMainOpportunity: 'ia_automatizacion',
          impactExplanation:
            'Los nuevos hábitos del aspirante exigen respuestas ágiles y trámites digitales en menos de 24 horas; de no agilizar la inscripción, los prospectos migran hacia competidores en línea. Paralelamente, la automatización de flujos representa una oportunidad para liberar carga administrativa.',
        },
        stage04: {
          problems: [
            {
              id: 'problem-1',
              name: 'Demora en el proceso de inscripción',
              area: 'Admisiones y Control Escolar',
              description:
                'El ciclo completo desde que un aspirante solicita su inscripción hasta que queda matriculado supera el estándar comprometido de 48 horas.',
              symptom: 'Quejas frecuentes de estudiantes y aspirantes por demoras en validación de documentos.',
              possibleCause: 'Duplicidad en la captura de información entre el área comercial y control escolar.',
              consequence: 'Abandono del proceso de inscripción antes de concluir el pago inicial.',
              evidence: 'Registros administrativos, correos de seguimiento y solicitudes incompletas en el último periodo.',
              evidenceStatus: 'disponible',
              relatedTrendId: 'nuevo_consumidor',
            },
            {
              id: 'problem-2',
              name: 'Deserción temprana en el primer cuatrimestre',
              area: 'Servicios Escolares y Coordinación Académica',
              description:
                'Estudiantes de nuevo ingreso en modalidad ejecutiva abandonan sus estudios durante las primeras ocho semanas del ciclo.',
              symptom: 'Incremento de solicitudes de baja temporal y ausentismo en la semana cuatro.',
              possibleCause: 'Falta de diagnóstico temprano de nivelación académica y seguimiento oportuno en plataforma.',
              consequence: 'Pérdida de ingresos recurrentes y menor eficiencia terminal de la cohorte.',
              evidence: 'Listas de asistencia y actas de baja del ciclo anterior pendientes de cruzar por plantel.',
              evidenceStatus: 'pendiente',
              relatedTrendId: 'mercado_laboral',
            },
            {
              id: 'problem-3',
              name: 'Baja conversión de convenios empresariales en matrículas',
              area: 'Vinculación Empresarial',
              description:
                'Los acuerdos firmados con empresas locales generan menos inscripciones efectivas de colaboradores de lo proyectado anualmente.',
              symptom: 'Convenios activos sin alumnos inscritos durante dos periodos consecutivos.',
              possibleCause: 'Oferta de horarios poco compatible con turnos operativos y escaso seguimiento post-firma.',
              consequence: 'Subutilización del canal B2B y dependencia excesiva de publicidad pagada.',
              evidence: 'Bitácora de convenios vigentes y reporte semestral de becas aplicadas.',
              evidenceStatus: 'disponible',
              relatedTrendId: 'cadenas_globales',
            },
          ],
        },
        stage05: {
          scoresByProblem: {
            'problem-1': {
              competitiveness: 5,
              economic: 5,
              urgency: 5,
              feasibility: 4,
              information: 5,
            },
            'problem-2': {
              competitiveness: 4,
              economic: 4,
              urgency: 4,
              feasibility: 3,
              information: 3,
            },
            'problem-3': {
              competitiveness: 3,
              economic: 4,
              urgency: 3,
              feasibility: 4,
              information: 4,
            },
          },
          selectedProblemId: 'problem-1',
          selectionJustification:
            'La demora en el proceso de inscripción obtuvo la mayor puntuación ponderada (4.85), impacta directamente la captación de ingresos en el corto plazo, cuenta con registros verificables disponibles y presenta alta viabilidad para rediseñar el flujo entre áreas durante el semestre.',
        },
        stage06: {
          indicators: [
            {
              id: 'ind-1',
              name: 'Tiempo promedio de inscripción',
              definition: 'Días hábiles transcurridos desde la entrega inicial de solicitud hasta la matrícula formal confirmada.',
              formula: 'Suma de días hábiles de procesamiento / Total de inscripciones completadas',
              unit: 'días hábiles',
              isCurrentValuePending: false,
              currentValue: 4.5,
              howToObtain: '',
              direction: 'disminuir',
              targetValue: 2,
              targetMin: null,
              targetMax: null,
              source: 'Sistema de inscripciones y bitácora de control escolar',
              frequency: 'Semanal',
              responsible: 'Coordinación de Control Escolar',
            },
            {
              id: 'ind-2',
              name: 'Tasa de abandono en proceso de inscripción',
              definition: 'Porcentaje de aspirantes con expediente iniciado que no concluyen su matrícula dentro de los 15 días naturales.',
              formula: '(Expedientes iniciados no matriculados / Total de expedientes iniciados) × 100',
              unit: '%',
              isCurrentValuePending: false,
              currentValue: 24,
              howToObtain: '',
              direction: 'disminuir',
              targetValue: 10,
              targetMin: null,
              targetMax: null,
              source: 'Reporte de embudo de admisiones',
              frequency: 'Mensual',
              responsible: 'Jefatura de Admisiones',
            },
            {
              id: 'ind-3',
              name: 'Porcentaje de expedientes con retrabajo por captura duplicada',
              definition: 'Proporción de solicitudes devueltas para corrección o reingreso manual de datos entre áreas.',
              formula: '(Expedientes con incidencia de captura / Total de expedientes revisados) × 100',
              unit: '%',
              isCurrentValuePending: true,
              currentValue: null,
              howToObtain:
                'Muestreo auditado sobre 60 expedientes del próximo periodo semanal mediante lista de verificación en ventanilla y correo.',
              direction: 'disminuir',
              targetValue: 5,
              targetMin: null,
              targetMax: null,
              source: 'Bitácora de incidencias Admisiones–Control Escolar',
              frequency: 'Semanal',
              responsible: 'Analista de Procesos Administrativos',
            },
          ],
          executiveStatement:
            'El Instituto Tecnológico del Desierto presenta una sólida diferenciación académica, pero enfrenta fricciones operativas internas. El problema prioritario es la demora en el proceso de inscripción, que actualmente promedia 4.5 días hábiles y se asocia con un abandono del 24% de los aspirantes que inician trámite. Esto genera pérdida de matrícula y presión comercial en un entorno donde el nuevo consumidor exige respuestas ágiles. Se plantea como hipótesis preliminar la duplicidad en la captura de datos y validaciones desconectadas entre Admisiones y Control Escolar. El propósito del diagnóstico será mapear el flujo real, confirmar las causas raíz y diseñar una intervención que reduzca el tiempo de inscripción a 2 días hábiles.',
          reflectionLearning:
            'Comprendí que la competitividad no depende únicamente del prestigio académico o la propuesta de valor; las ineficiencias administrativas silenciosas en el primer contacto pueden anular la inversión comercial.',
          reflectionPendingInfo:
            'Necesito auditar una muestra semanal de expedientes para cuantificar la tasa exacta de retrabajos por captura duplicada y medir los tiempos muertos entre el pago y la validación documental.',
        },
        calculated: {
          positioning: {
            productivityEvaluatedCount: 0,
            competitivenessEvaluatedCount: 0,
            productivityAverage: null,
            competitivenessAverage: null,
            isValidForClassification: false,
            quadrant: null,
            interpretation: '',
            preliminaryRecommendation: '',
          },
          trends: {
            items: [],
            sortedItems: [],
            topThreatIds: [],
            topOpportunityIds: [],
            maxThreatExposure: null,
            maxOpportunityExposure: null,
          },
          prioritization: {
            rows: [],
            recommendedIds: [],
            hasTieAtTop: false,
          },
          indicatorGaps: [
            { status: 'incomplete', absoluteDiff: null, percentage: null, label: '', directionLabel: '' },
            { status: 'incomplete', absoluteDiff: null, percentage: null, label: '', directionLabel: '' },
            { status: 'incomplete', absoluteDiff: null, percentage: null, label: '', directionLabel: '' },
          ],
          progressPercent: 100,
        },
      },
      additionalLabs: {
        'lab-02': {
          currentStage: 6,
          completed: true,
          completedAt: now,
          timerSecondsElapsed: 1620,
          stage01: {
            syncedFromLab01: true,
            companyName: 'Instituto Tecnológico del Desierto, A.C.',
            interventionArea: 'Admisiones y Control Escolar',
            identifiedNeed:
              'Demora en el proceso de inscripción (4.5 días hábiles frente a un compromiso de 2 días) y abandono del 24% de expedientes iniciados.',
            affectedCustomers:
              'Aspirantes adultos trabajadores, estudiantes de nuevo ingreso y asesores de admisiones (clientes internos).',
            competitiveAttributes: ['Rapidez', 'Servicio', 'Confiabilidad'],
            associatedIndicatorId: 'ind-1',
            associatedIndicatorName: 'Tiempo promedio de inscripción (días hábiles)',
            problemImpactOnCustomerValue:
              'Cuando el aspirante espera más de 48 horas sin confirmación ni claridad sobre su documentación, percibe desorganización y elige alternativas en línea que resuelven la inscripción el mismo día.',
          },
          stage02: {
            paradigms: [
              {
                id: 'paradigm-1',
                currentParadigm:
                  'Cada área debe volver a capturar y validar manualmente en su propio formato los documentos del aspirante.',
                whyItExists:
                  'Se heredó del esquema presencial en papel donde Admisiones y Control Escolar funcionaban como departamentos separados por control interno.',
                competitiveConsequence:
                  'Duplica el trabajo operativo, prolonga la matrícula a 4.5 días hábiles y eleva la probabilidad de errores tipográficos y devoluciones.',
                evidenceClassification: 'hecho_comprobado',
                availableEvidence:
                  'Bitácora de incidencias y correos internos del último periodo que documentan recaptura manual entre áreas.',
                howToVerify:
                  'Mapear una muestra de 60 expedientes semanales midiendo cuántas veces se ingresan los mismos campos en sistemas distintos.',
              },
              {
                id: 'paradigm-2',
                currentParadigm:
                  'El aspirante adulto prefiere acudir en persona o esperar confirmación por correo durante horario de oficina.',
                whyItExists:
                  'Creencia histórica del equipo directivo basada en el perfil de matrícula anterior a la expansión de programas híbridos.',
                competitiveConsequence:
                  'Limita la respuesta fuera de horario laboral y provoca que prospectos con turnos rotativos abandonen antes de pagar.',
                evidenceClassification: 'supuesto_pendiente',
                availableEvidence:
                  'Comentarios informales de asesores comerciales; no existe encuesta estructurada reciente de preferencia de canal.',
                howToVerify:
                  'Aplicar una encuesta breve a 80 aspirantes (inscritos y no inscritos) sobre canales preferidos y revisar horas pico de solicitudes.',
              },
            ],
          },
          stage03: {
            perspectives: [
              {
                id: 'calidad',
                opportunity:
                  'Aplicar principios Lean para estandarizar una sola lista de verificación digital y eliminar retrabajos entre Admisiones y Control Escolar, involucrando al personal operativo en un ambiente de seguridad psicológica.',
                notApplicable: false,
                notApplicableJustification: '',
              },
              {
                id: 'reingenieria',
                opportunity:
                  'Rediseñar de extremo a extremo el flujo de inscripción bajo el principio de captura única desde el primer contacto del aspirante hasta la matrícula confirmada.',
                notApplicable: false,
                notApplicableJustification: '',
              },
              {
                id: 'geo_sui',
                opportunity:
                  'Estructurar requisitos, costos, fechas y respuestas frecuentes con datos verificables (GEO) y ofrecer una interfaz de consulta conversacional e híbrida (SUI) para reducir dudas repetitivas antes y durante la inscripción.',
                notApplicable: false,
                notApplicableJustification: '',
              },
              {
                id: 'bioinformacion',
                opportunity: '',
                notApplicable: true,
                notApplicableJustification:
                  'El reto actual se centra en flujos administrativos de inscripción y experiencia de servicio educativo; los métodos de bioinformación y análisis de datos biológicos no tienen aplicación directa en este proceso.',
              },
            ],
            priorityAlternatives: [
              {
                id: 'alt-1',
                sourcePerspectiveId: 'reingenieria',
                alternative: 'Flujo digital de inscripción con captura única y validación concurrente.',
                paradigmTransformed: 'Doble captura secuencial entre Admisiones y Control Escolar.',
                competitiveAttribute: 'Rapidez',
                potentialBenefit:
                  'Reducir el ciclo de inscripción de 4.5 a 2 días hábiles y disminuir devoluciones de expedientes.',
              },
              {
                id: 'alt-2',
                sourcePerspectiveId: 'geo_sui',
                alternative:
                  'Guía de requisitos estructurada (GEO) con asistente híbrido de consulta de trámites (SUI).',
                paradigmTransformed: 'Atención reactiva dependiente de horario de oficina.',
                competitiveAttribute: 'Servicio',
                potentialBenefit:
                  'Permitir al aspirante resolver dudas 24/7 con información oficial y reducir abandono por incertidumbre.',
              },
            ],
          },
          stage04: {
            customerValue:
              'Confirmación clara de requisitos y matrícula en menos de 48 horas, sin entregas duplicadas de documentos ni traslados innecesarios.',
            competitiveValue:
              'Igualar o superar la agilidad de universidades 100% en línea conservando el acompañamiento personalizado y el prestigio regional.',
            economicValueDescription:
              'Recuperación de horas administrativas dedicadas a correcciones y captura duplicada, junto con menor pérdida de prospectos en el embudo.',
            indicatorName: 'Expedientes con retrabajo por captura duplicada (mensual)',
            indicatorUnit: 'expedientes/mes',
            isBaselinePending: false,
            baselinePendingPlan: '',
            currentSituation: 120,
            proposedTarget: 40,
            direction: 'disminuir',
            targetDate: '2027-06-30',
            benefitType: 'reduccion_costos',
            unitEconomicValue: 250,
            unitEconomicLabel: 'MXN por expediente corregido',
            periodCount: 6,
            periodUnit: 'meses',
            pendingAssumptions:
              'Confirmar mediante muestreo real el volumen mensual exacto de expedientes reprocesados, el costo hora-persona de revisión y que no se dupliquen beneficios con ingresos por matrícula retenida.',
          },
          stage05: {
            executiveOpportunityStatement:
              'Ayudar a Instituto Tecnológico del Desierto, A.C. a fortalecer su competitividad mediante rapidez, servicio y confiabilidad, cuestionando "cada área debe volver a capturar y validar manualmente los documentos del aspirante" y buscando alcanzar 40 expedientes/mes con retrabajo (y ciclo de 2 días hábiles) para 2027-06-30, con un valor económico potencial de $120,000 en 6 meses.',
            infoToValidateWithClient:
              'Confirmar con Admisiones y Control Escolar la línea base exacta de retrabajos, el tiempo real por etapa del trámite, la normativa documental obligatoria y las preferencias de canal de los aspirantes.',
            aspectsForProposal:
              'Alcance del diagnóstico formal, cronograma de entrevistas y muestreo, entregables de análisis costo-beneficio y ROI de las dos alternativas, requerimientos de capacitación y riesgos de implementación.',
            professionalResponsibility:
              'Presentar estimaciones económicas como proyecciones ex ante sustentadas en supuestos explícitos, no prometer resultados garantizados antes del diagnóstico y proteger la confidencialidad de los datos estudiantiles.',
          },
          calculated: {
            economicValue: {
              status: 'incomplete',
              estimatedImprovementPerPeriod: null,
              valuePerPeriod: null,
              totalPotentialValue: null,
              summaryLabel: '',
            },
            progressPercent: 100,
          },
        },
      },
    },
  };

  return recalculateDossier(raw);
}
