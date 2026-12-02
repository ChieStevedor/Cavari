import { useEffect, useRef, useState } from 'react';
import { formatCompactCurrency, formatCurrency } from '../format';
import { currentWeekStart, formatWeekShort, shiftWeek, weekRange } from '../time';
import type { Transaction } from '../types';

interface TrendChartProps {
  transactions: Transaction[];
  currentBalance: number;
  investmentsBalance: number;
  balanceSnapshots: Record<string, number>;
  weeklyBalanceSnapshots: Record<string, number>;
  weeklyInvestmentSnapshots: Record<string, number>;
}

function weeksBetween(min: string, max: string): string[] {
  const result: string[] = [];
  let cursor = min;
  while (cursor <= max) {
    result.push(cursor);
    cursor = shiftWeek(cursor, 1);
  }
  return result;
}

type Series = { label: string; color: string; values: (number | null)[] };

const PX_PER_POINT = 34;
const MIN_PLOT_WIDTH = 260;
const H = 150;
const PAD_X_INNER = 14;
const PAD_Y_TOP = 14;
const PAD_Y_BOTTOM = 34;
const Y_AXIS_WIDTH = 44;

function LineChart({ weeks, series }: { weeks: string[]; series: Series[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const n = weeks.length;
  const W = Math.max(MIN_PLOT_WIDTH, PAD_X_INNER * 2 + (n - 1) * PX_PER_POINT);
  const innerHeight = H - PAD_Y_TOP - PAD_Y_BOTTOM;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [n]);

  const defined = series.flatMap((s) => s.values).filter((v): v is number => v !== null);
  const dataMin = defined.length > 0 ? Math.min(...defined) : 0;
  const dataMax = defined.length > 0 ? Math.max(...defined) : 1;
  const span = dataMax - dataMin || Math.abs(dataMax) || 1;
  const domainMin = dataMin - span * 0.15;
  const domainMax = dataMax + span * 0.15;

  function xAt(i: number): number {
    return n <= 1 ? W / 2 : PAD_X_INNER + i * PX_PER_POINT;
  }
  function yAt(v: number): number {
    const t = (v - domainMin) / (domainMax - domainMin);
    return PAD_Y_TOP + (1 - t) * innerHeight;
  }

  function buildPath(values: (number | null)[]): string {
    let d = '';
    let drawing = false;
    values.forEach((v, i) => {
      if (v === null) {
        drawing = false;
        return;
      }
      const x = xAt(i);
      const y = yAt(v);
      d += `${drawing ? ' L' : d ? ' M' : 'M'} ${x.toFixed(2)} ${y.toFixed(2)}`;
      drawing = true;
    });
    return d;
  }

  function handlePointer(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const svgX = e.clientX - rect.left;
    const idx = Math.max(0, Math.min(n - 1, Math.round((svgX - PAD_X_INNER) / PX_PER_POINT)));
    setHoveredIndex(idx);
  }

  const showZeroLine = domainMin < 0 && domainMax > 0;
  const hovered = hoveredIndex !== null ? weeks[hoveredIndex] : null;
  const hoveredX = hoveredIndex !== null ? xAt(hoveredIndex) : 0;
  const anchorClass =
    hoveredIndex === 0 ? '' : hoveredIndex === n - 1 ? '-translate-x-full' : '-translate-x-1/2';

  const yTicks = [0, 0.5, 1].map((t) => ({
    y: PAD_Y_TOP + t * innerHeight,
    value: domainMax - t * (domainMax - domainMin),
  }));

  return (
    <div>
      {series.length > 1 && (
        <div className="mb-2 flex items-center gap-3">
          {series.map((s) => (
            <div key={s.label} className="flex items-center gap-1.5 text-[11px] text-[#8A8478]">
              <span className="h-[3px] w-3 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </div>
          ))}
        </div>
      )}

      <div className="flex">
        <div className="relative shrink-0" style={{ width: Y_AXIS_WIDTH, height: H }}>
          {yTicks.map(({ y, value }) => (
            <div
              key={y}
              className="absolute right-1 -translate-y-1/2 text-[8px] text-[#8A8478]"
              style={{ top: y }}
            >
              {formatCompactCurrency(value)}
            </div>
          ))}
        </div>

        <div ref={scrollRef} className="flex-1 overflow-x-auto">
          <div className="relative" style={{ width: W, height: H }}>
            <svg
              width={W}
              height={H}
              viewBox={`0 0 ${W} ${H}`}
              className="touch-pan-x"
              onPointerMove={handlePointer}
              onPointerDown={handlePointer}
              onPointerLeave={() => setHoveredIndex(null)}
            >
              {yTicks.map(({ y }) => (
                <line
                  key={y}
                  x1={0}
                  x2={W}
                  y1={y}
                  y2={y}
                  stroke="#E8E3D9"
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {showZeroLine && (
                <line
                  x1={0}
                  x2={W}
                  y1={yAt(0)}
                  y2={yAt(0)}
                  stroke="#8A8478"
                  strokeWidth={1.25}
                  vectorEffect="non-scaling-stroke"
                />
              )}

              {weeks.map((w, i) => {
                const x = xAt(i);
                const y = H - PAD_Y_BOTTOM + 11;
                return (
                  <text
                    key={w}
                    x={x}
                    y={y}
                    fontSize={7.5}
                    fill="#8A8478"
                    textAnchor="end"
                    transform={`rotate(-40 ${x} ${y})`}
                  >
                    {formatWeekShort(w)}
                  </text>
                );
              })}

              {hoveredIndex !== null && (
                <line
                  x1={xAt(hoveredIndex)}
                  x2={xAt(hoveredIndex)}
                  y1={PAD_Y_TOP}
                  y2={H - PAD_Y_BOTTOM}
                  stroke="#8A8478"
                  strokeWidth={1}
                  strokeDasharray="3,3"
                  vectorEffect="non-scaling-stroke"
                />
              )}

              {series.map((s) => (
                <g key={s.label}>
                  <path
                    d={buildPath(s.values)}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={2}
                    vectorEffect="non-scaling-stroke"
                  />
                  {s.values.map((v, i) =>
                    v === null ? null : (
                      <circle
                        key={i}
                        cx={xAt(i)}
                        cy={yAt(v)}
                        r={hoveredIndex === i ? 3.5 : 2.5}
                        fill={s.color}
                      />
                    ),
                  )}
                </g>
              ))}
            </svg>

            {hovered !== null && (
              <div
                className={`pointer-events-none absolute top-0 ${anchorClass} rounded-lg bg-[#2B2620] px-2 py-1.5 text-[11px] text-white shadow-sm`}
                style={{ left: hoveredX }}
              >
                <div className="font-medium text-white/70">{formatWeekShort(hovered)}</div>
                {series.map((s) => {
                  const v = s.values[hoveredIndex!];
                  return (
                    <div key={s.label} className="flex items-center gap-1.5 whitespace-nowrap">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.color }} />
                      <span>{v === null ? 'No data' : formatCurrency(v)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TrendChart({
  transactions,
  currentBalance,
  investmentsBalance,
  balanceSnapshots,
  weeklyBalanceSnapshots,
  weeklyInvestmentSnapshots,
}: TrendChartProps) {
  const { min: minWeek, max: maxWeek } = weekRange(transactions.map((t) => t.date));
  const weeks = weeksBetween(minWeek, maxWeek);
  const currentWeek = currentWeekStart();

  const incomeValues = weeks.map((w) =>
    transactions
      .filter((t) => t.type === 'income' && t.date >= w && t.date < shiftWeek(w, 1))
      .reduce((sum, t) => sum + t.amount, 0),
  );
  const expenseValues = weeks.map((w) =>
    transactions
      .filter((t) => t.type === 'expense' && t.date >= w && t.date < shiftWeek(w, 1))
      .reduce((sum, t) => sum + t.amount, 0),
  );
  // Weekly balance snapshots are a new, empty-by-default dataset, while the
  // older monthly ones may already hold real history - so until enough
  // weekly points accumulate, fall back to that month's snapshot rather than
  // showing a gap for weeks that predate weekly tracking.
  const balanceValues = weeks.map((w) => {
    if (w === currentWeek) return currentBalance;
    return weeklyBalanceSnapshots[w] ?? balanceSnapshots[w.slice(0, 7)] ?? null;
  });
  const investmentValues = weeks.map((w) =>
    w === currentWeek ? investmentsBalance : weeklyInvestmentSnapshots[w] ?? null,
  );

  const hasAnyData = weeks.length > 1;

  return (
    <div className="rounded-2xl border border-[#E8E3D9] bg-white p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#8A8478]">
        Trends
      </h2>

      {!hasAnyData ? (
        <p className="text-xs text-[#8A8478]">Not enough history yet to show trends.</p>
      ) : (
        <div className="flex flex-col gap-5">
          <div>
            <h3 className="mb-1 text-xs font-semibold text-[#8A8478]">
              Total balance &amp; investments
            </h3>
            <LineChart
              weeks={weeks}
              series={[
                { label: 'Total balance', color: '#2a78d6', values: balanceValues },
                { label: 'Investments', color: '#1baf7a', values: investmentValues },
              ]}
            />
          </div>

          <div>
            <h3 className="mb-1 text-xs font-semibold text-[#8A8478]">Income &amp; expenses</h3>
            <LineChart
              weeks={weeks}
              series={[
                { label: 'Income', color: '#2a78d6', values: incomeValues },
                { label: 'Expenses', color: '#eb6834', values: expenseValues },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}
