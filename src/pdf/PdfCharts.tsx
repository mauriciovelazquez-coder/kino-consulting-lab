import React from 'react';
import { Circle, G, Line, Rect, Svg, Text as SvgText } from '@react-pdf/renderer';
import type { PrioritizedProblemResult, TrendCalculatedItem } from '../types/dossier';

interface PdfPositioningMatrixProps {
  productivity: number | null;
  competitiveness: number | null;
  organizationName: string;
}

/**
 * Gráfica vectorial nativa de 4 cuadrantes (Productividad 1-5 vs Competitividad 1-5)
 * con punto de corte pedagógico en 3.5.
 */
export const PdfPositioningMatrix: React.FC<PdfPositioningMatrixProps> = ({
  productivity,
  competitiveness,
  organizationName,
}) => {
  const width = 260;
  const height = 190;
  const padLeft = 32;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const toX = (val: number) => padLeft + ((val - 1) / 4) * plotW;
  const toY = (val: number) => padTop + ((5 - val) / 4) * plotH;

  const cutX = toX(3.5);
  const cutY = toY(3.5);

  const hasPoint = productivity !== null && competitiveness !== null;
  const ptX = hasPoint ? toX(Math.min(5, Math.max(1, productivity))) : 0;
  const ptY = hasPoint ? toY(Math.min(5, Math.max(1, competitiveness))) : 0;

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {/* Cuadrante superior izquierdo */}
      <Rect
        x={padLeft}
        y={padTop}
        width={cutX - padLeft}
        height={cutY - padTop}
        fill="#DCEAF5"
        fillOpacity={0.45}
      />
      {/* Cuadrante superior derecho */}
      <Rect
        x={cutX}
        y={padTop}
        width={padLeft + plotW - cutX}
        height={cutY - padTop}
        fill="#16835F"
        fillOpacity={0.1}
      />
      {/* Cuadrante inferior izquierdo */}
      <Rect
        x={padLeft}
        y={cutY}
        width={cutX - padLeft}
        height={padTop + plotH - cutY}
        fill="#C24141"
        fillOpacity={0.08}
      />
      {/* Cuadrante inferior derecho */}
      <Rect
        x={cutX}
        y={cutY}
        width={padLeft + plotW - cutX}
        height={padTop + plotH - cutY}
        fill="#D97706"
        fillOpacity={0.1}
      />

      {/* Marco exterior */}
      <Rect
        x={padLeft}
        y={padTop}
        width={plotW}
        height={plotH}
        stroke="#94A3B8"
        strokeWidth={0.8}
        fill="none"
      />

      {/* Líneas divisorias en 3.5 */}
      <Line
        x1={cutX}
        y1={padTop}
        x2={cutX}
        y2={padTop + plotH}
        stroke="#152B47"
        strokeWidth={1}
        strokeDasharray="3 3"
      />
      <Line
        x1={padLeft}
        y1={cutY}
        x2={padLeft + plotW}
        y2={cutY}
        stroke="#152B47"
        strokeWidth={1}
        strokeDasharray="3 3"
      />

      {/* Etiquetas de cuadrantes */}
      <SvgText x={padLeft + 5} y={padTop + 11} style={{ fontSize: 6.5, fill: '#152B47', fontWeight: 700 }}>
        Diferenciación con
      </SvgText>
      <SvgText x={padLeft + 5} y={padTop + 19} style={{ fontSize: 6.5, fill: '#152B47', fontWeight: 700 }}>
        ineficiencias
      </SvgText>

      <SvgText x={cutX + 5} y={padTop + 11} style={{ fontSize: 6.5, fill: '#16835F', fontWeight: 700 }}>
        Excelencia
      </SvgText>
      <SvgText x={cutX + 5} y={padTop + 19} style={{ fontSize: 6.5, fill: '#16835F', fontWeight: 700 }}>
        competitiva
      </SvgText>

      <SvgText x={padLeft + 5} y={padTop + plotH - 12} style={{ fontSize: 6.5, fill: '#C24141', fontWeight: 700 }}>
        Vulnerabilidad
      </SvgText>
      <SvgText x={padLeft + 5} y={padTop + plotH - 4} style={{ fontSize: 6.5, fill: '#C24141', fontWeight: 700 }}>
        organizacional
      </SvgText>

      <SvgText x={cutX + 5} y={padTop + plotH - 12} style={{ fontSize: 6.5, fill: '#D97706', fontWeight: 700 }}>
        Eficiencia sin
      </SvgText>
      <SvgText x={cutX + 5} y={padTop + plotH - 4} style={{ fontSize: 6.5, fill: '#D97706', fontWeight: 700 }}>
        diferenciación
      </SvgText>

      {/* Ticks Eje X y Y */}
      {[1, 2, 3, 4, 5].map((tick) => (
        <G key={`tick-${tick}`}>
          <SvgText
            x={toX(tick) - 2}
            y={padTop + plotH + 10}
            style={{ fontSize: 7, fill: '#64748B' }}
          >
            {String(tick)}
          </SvgText>
          <SvgText
            x={padLeft - 11}
            y={toY(tick) + 2.5}
            style={{ fontSize: 7, fill: '#64748B' }}
          >
            {String(tick)}
          </SvgText>
        </G>
      ))}
      <SvgText x={cutX - 5} y={padTop + plotH + 10} style={{ fontSize: 6.5, fill: '#152B47', fontWeight: 700 }}>
        3.5
      </SvgText>
      <SvgText x={padLeft - 16} y={cutY + 2.5} style={{ fontSize: 6.5, fill: '#152B47', fontWeight: 700 }}>
        3.5
      </SvgText>

      {/* Títulos de ejes */}
      <SvgText
        x={padLeft + plotW / 2 - 22}
        y={height - 4}
        style={{ fontSize: 7.5, fill: '#152B47', fontWeight: 700 }}
      >
        Productividad
      </SvgText>
      <SvgText
        x={9}
        y={padTop + plotH / 2 + 22}
        transform={`rotate(-90 9 ${padTop + plotH / 2 + 22})`}
        style={{ fontSize: 7.5, fill: '#152B47', fontWeight: 700 }}
      >
        Competitividad
      </SvgText>

      {/* Punto destacado */}
      {hasPoint && (() => {
        const labelStr = `${organizationName.slice(0, 14) || 'Org.'} (${productivity.toFixed(2)}, ${competitiveness.toFixed(2)})`;
        const pillWidth = Math.min(112, Math.max(76, labelStr.length * 3.7 + 10));
        const pillHeight = 13;
        const rawX = ptX - pillWidth / 2;
        const pillX = Math.min(Math.max(rawX, padLeft + 4), padLeft + plotW - pillWidth - 4);
        const pillY = competitiveness < 2.2 ? ptY - 21 : ptY + 9;
        return (
          <G>
            <Circle cx={ptX} cy={ptY} r={6} fill="#259D9B" stroke="#152B47" strokeWidth={1.5} />
            <Rect
              x={pillX}
              y={pillY}
              width={pillWidth}
              height={pillHeight}
              rx={2}
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth={0.7}
            />
            <SvgText
              x={pillX + 4}
              y={pillY + 9}
              style={{ fontSize: 6.4, fill: '#152B47', fontWeight: 700 }}
            >
              {labelStr}
            </SvgText>
          </G>
        );
      })()}
    </Svg>
  );
};

interface PdfExposureBarChartProps {
  trends: TrendCalculatedItem[];
}

export const PdfExposureBarChart: React.FC<PdfExposureBarChartProps> = ({ trends }) => {
  const width = 240;
  const rowH = 14.5;
  const padTop = 5;
  const padBottom = 12;
  const labelW = 92;
  const barAreaW = 102;
  const height = padTop + trends.length * rowH + padBottom;

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {/* Líneas guía verticales */}
      {[0, 5, 10, 15, 20, 25].map((tick) => {
        const x = labelW + (tick / 25) * barAreaW;
        return (
          <G key={`grid-${tick}`}>
            <Line
              x1={x}
              y1={padTop}
              x2={x}
              y2={padTop + trends.length * rowH}
              stroke="#E2E8F0"
              strokeWidth={0.6}
            />
            <SvgText
              x={x - 3}
              y={padTop + trends.length * rowH + 9}
              style={{ fontSize: 6.2, fill: '#64748B' }}
            >
              {String(tick)}
            </SvgText>
          </G>
        );
      })}

      {trends.map((t, idx) => {
        const exp = t.exposure ?? 0;
        const y = padTop + idx * rowH;
        const barW = (exp / 25) * barAreaW;
        const color =
          exp >= 16 ? '#C24141' : exp >= 11 ? '#D97706' : exp >= 6 ? '#28649B' : '#16835F';
        const shortLabel = t.name.length > 20 ? `${t.name.slice(0, 18)}…` : t.name;

        return (
          <G key={t.id}>
            <SvgText x={0} y={y + 9.5} style={{ fontSize: 6.5, fill: '#172B4D' }}>
              {shortLabel}
            </SvgText>
            <Rect
              x={labelW}
              y={y + 2.5}
              width={Math.max(barW, 1)}
              height={8.5}
              rx={1.5}
              fill={color}
            />
            <SvgText
              x={labelW + barW + 4}
              y={y + 9.5}
              style={{ fontSize: 6.5, fill: '#152B47', fontWeight: 700 }}
            >
              {t.exposure !== null ? `${t.exposure} (${t.exposureLevel})` : 'Pend.'}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
};

interface PdfPrioritizationChartProps {
  rows: PrioritizedProblemResult[];
}

export const PdfPrioritizationChart: React.FC<PdfPrioritizationChartProps> = ({ rows }) => {
  const width = 520;
  const rowH = 12.5;
  const padTop = 3;
  const padBottom = 10;
  const labelW = 210;
  const barAreaW = 250;
  const height = padTop + rows.length * rowH + padBottom;

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {[0, 1, 2, 3, 4, 5].map((tick) => {
        const x = labelW + (tick / 5) * barAreaW;
        return (
          <G key={`pgrid-${tick}`}>
            <Line
              x1={x}
              y1={padTop}
              x2={x}
              y2={padTop + rows.length * rowH}
              stroke="#E2E8F0"
              strokeWidth={0.7}
            />
            <SvgText
              x={x - 2}
              y={padTop + rows.length * rowH + 8.5}
              style={{ fontSize: 6.5, fill: '#64748B' }}
            >
              {String(tick)}
            </SvgText>
          </G>
        );
      })}

      {rows.map((r, idx) => {
        const score = r.weightedScore ?? 0;
        const y = padTop + idx * rowH;
        const barW = (score / 5) * barAreaW;
        const color = r.isRecommended ? '#16835F' : '#28649B';
        const shortName = r.problemName.length > 38 ? `${r.problemName.slice(0, 36)}…` : r.problemName;

        return (
          <G key={r.problemId}>
            <SvgText x={0} y={y + 9.5} style={{ fontSize: 7, fill: '#152B47', fontWeight: 600 }}>
              {shortName}
            </SvgText>
            <Rect x={labelW} y={y + 2.5} width={Math.max(barW, 1)} height={8.5} rx={2} fill={color} />
            <SvgText
              x={labelW + barW + 6}
              y={y + 9.5}
              style={{ fontSize: 7, fill: '#152B47', fontWeight: 700 }}
            >
              {r.weightedScore !== null ? `${r.weightedScore.toFixed(2)}` : '—'}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
};
