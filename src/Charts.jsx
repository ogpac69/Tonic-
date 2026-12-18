import React from 'react';
import { DEEP_WORK_THRESHOLD } from './data';

export default function DualDopamineGraphs({ sim, compareSim, showCircadian, label }) {
  const width = 720;
  const height = 165;
  const padL = 38;
  const padR = 14;
  const padT = 16;
  const padB = 22;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toPoints = (arr) =>
    arr
      .map((v, i) => {
        const x = padL + (i / Math.max(1, arr.length - 1)) * plotW;
        const y = padT + plotH - (v / 100) * plotH;
        return x.toFixed(1) + ',' + y.toFixed(1);
      })
      .join(' ');

  const thresholdY = padT + plotH - (DEEP_WORK_THRESHOLD / 100) * plotH;
  const isBurnout = sim.endTonic < DEEP_WORK_THRESHOLD;
  const vb = '0 0 ' + width + ' ' + height;

  return (
    <div className="space-y-4">
      {label && (
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
          {label}
        </div>
      )}

      {/* TOP GRAPH: PHASIC ACTIVITY */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">
            Phasic Activity <span className="font-normal text-slate-400">(Fast, spiky bursts)</span>
          </span>
          <span className="font-medium text-amber-400">Peak Spike: {sim.peakPhasic}%</span>
        </div>
        <svg viewBox={vb} className="w-full overflow-visible">
          {[25, 50, 75, 100].map((tick) => {
            const y = padT + plotH - (tick / 100) * plotH;
            return (
              <g key={tick}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#1e293b" strokeDasharray="3 3" />
                <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-500 text-[9px]">
                  {tick === 100 ? 'HIGH' : tick === 25 ? 'LOW' : String(tick)}
                </text>
              </g>
            );
          })}
          {compareSim && (
            <polyline
              fill="none"
              stroke="#64748b"
              strokeWidth="1.75"
              strokeDasharray="4 3"
              points={toPoints(compareSim.phasicSeries)}
            />
          )}
          <polyline
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.25"
            strokeLinejoin="round"
            points={toPoints(sim.phasicSeries)}
          />
        </svg>
      </div>

      {/* BOTTOM GRAPH: TONIC BASELINE / FLOOR LINE */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">
            Tonic Level / Floor Line <span className="font-normal text-slate-400">(Slow motivational baseline)</span>
          </span>
          <span className={'font-medium ' + (isBurnout ? 'text-rose-400' : 'text-emerald-400')}>
            {isBurnout ? 'Critically low — deep work feels hard' : 'Healthy baseline — focus accessible'}
          </span>
        </div>
        <svg viewBox={vb} className="w-full overflow-visible">
          <rect
            x={padL}
            y={thresholdY}
            width={plotW}
            height={padT + plotH - thresholdY}
            fill="rgba(244, 63, 94, 0.08)"
          />
          {[25, 50, 75, 100].map((tick) => {
            const y = padT + plotH - (tick / 100) * plotH;
            return (
              <g key={tick}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#1e293b" strokeDasharray="3 3" />
                <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-500 text-[9px]">
                  {tick === 100 ? 'HIGH' : tick === 25 ? 'LOW' : String(tick)}
                </text>
              </g>
            );
          })}
          <line
            x1={padL}
            y1={thresholdY}
            x2={width - padR}
            y2={thresholdY}
            stroke="#f43f5e"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          <text
            x={width - padR - 4}
            y={thresholdY - 5}
            textAnchor="end"
            className="fill-rose-400 text-[10px] font-semibold"
          >
            Deep work threshold ({DEEP_WORK_THRESHOLD}%)
          </text>
          {showCircadian && (
            <polyline
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              opacity="0.75"
              points={toPoints(sim.circadianSeries)}
            />
          )}
          {compareSim && (
            <polyline
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2"
              strokeDasharray="5 3"
              points={toPoints(compareSim.tonicSeries)}
            />
          )}
          <polyline
            fill="none"
            stroke={isBurnout ? '#fb7185' : '#34d399'}
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={toPoints(sim.tonicSeries)}
          />
        </svg>
      </div>
    </div>
  );
}
