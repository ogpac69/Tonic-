
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Zap, Clock, Play, Pause, RotateCcw, FastForward, Volume2,
  Sparkles, AlertTriangle, Columns
} from 'lucide-react';
import { DEFAULT_ACTIVITIES, SESSION_PRESETS, runSimulation } from './data';
import DualDopamineGraphs from './Charts';
import RightPanel from './RightPanel';

const h = React.createElement;

export default function App() {
  const [activities, setActivities] = useState(DEFAULT_ACTIVITIES);

  const [routineA, setRoutineA] = useState({
    activeIds: ['reels', 'notifs', 'caffeine', 'music', 'walk'],
    tolerance: 1,
    sleepHours: 7,
    lateScreens: false,
    caffeineHour: 9,
    pingsPerHour: 10,
    audioDistraction: 30,
    flowBlock: false,
    socialTime: true,
    streakDays: 1,
    usePlanner: false,
    planner: {
      morning: ['reels', 'caffeine'],
      afternoon: ['emails', 'music', 'walk'],
      evening: ['youtube', 'meditation'],
    },
    envTemptation: 5,
    soundscapeActive: false,
  });

  const [compareMode, setCompareMode] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState('A');
  const [routineB, setRoutineB] = useState({
    ...routineA,
    activeIds: ['sunlight', 'water', 'breakfast', 'caffeine', 'meditation', 'reading'],
    pingsPerHour: 0,
    audioDistraction: 5,
    flowBlock: true,
    sleepHours: 8,
  });

  const [showCircadian, setShowCircadian] = useState(true);

  const [timerRunning, setTimerRunning] = useState(false);
  const [timerPhase, setTimerPhase] = useState('work');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [liveRecoveryBonus, setLiveRecoveryBonus] = useState(0);
  const [soundscape, setSoundscape] = useState('off');
  const [volume, setVolume] = useState(0.25);

  const audioCtxRef = useRef(null);
  const soundNodeRef = useRef(null);
  const gainNodeRef = useRef(null);

  const currentConfig = editingRoutine === 'A' ? routineA : routineB;
  const updateConfig = (patch) => {
    if (editingRoutine === 'A') setRoutineA((prev) => ({ ...prev, ...patch }));
    else setRoutineB((prev) => ({ ...prev, ...patch }));
  };

  const simA = useMemo(() => runSimulation(routineA, activities), [routineA, activities]);
  const simB = useMemo(() => runSimulation(routineB, activities), [routineB, activities]);
  const activeSim = editingRoutine === 'A' ? simA : simB;

  const pomodoroRec = useMemo(() => {
    const t = activeSim.endTonic;
    if (t < 38) return { workMin: 15, breakMin: 10, breakType: 'Zero-Stimulation Antidote (eyes closed / silent breathing)' };
    if (t < 52) return { workMin: 25, breakMin: 7, breakType: 'Antidote or Silent Walk (avoid screens)' };
    if (t < 68) return { workMin: 50, breakMin: 10, breakType: 'Active Low-Stimulation Break (stretch, water, sunlight)' };
    return { workMin: 75, breakMin: 15, breakType: 'Active Low-Stimulation Break (walk outdoors)' };
  }, [activeSim.endTonic]);

  useEffect(() => {
    if (!timerRunning) {
      setSecondsLeft((timerPhase === 'work' ? pomodoroRec.workMin : pomodoroRec.breakMin) * 60);
    }
  }, [pomodoroRec, timerPhase, timerRunning]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= speedMultiplier) {
          const nextPhase = timerPhase === 'work' ? 'break' : 'work';
          setTimerPhase(nextPhase);
          setLiveRecoveryBonus((b) => Math.min(25, b + (timerPhase === 'break' ? 6 : 3)));
          return (nextPhase === 'work' ? pomodoroRec.workMin : pomodoroRec.breakMin) * 60;
        }
        return prev - speedMultiplier;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, speedMultiplier, timerPhase, pomodoroRec]);

  useEffect(() => {
    updateConfig({ soundscapeActive: soundscape !== 'off' });

    if (soundNodeRef.current) {
      try {
        soundNodeRef.current.forEach((n) => n.stop && n.stop());
      } catch (_) {}
      soundNodeRef.current = null;
    }

    if (soundscape === 'off') return;

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(ctx.destination);
    gainNodeRef.current = gain;

    if (soundscape === 'brown' || soundscape === 'rain') {
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (soundscape === 'brown') {
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 3.5;
        } else {
          output[i] = white * 0.4;
        }
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = soundscape === 'brown' ? 'lowpass' : 'bandpass';
      filter.frequency.value = soundscape === 'brown' ? 320 : 1100;

      whiteNoise.connect(filter);
      filter.connect(gain);
      whiteNoise.start(0);
      soundNodeRef.current = [whiteNoise];
    } else if (soundscape === 'binaural') {
      const merger = ctx.createChannelMerger(2);
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      oscL.frequency.value = 200;
      oscR.frequency.value = 240;
      oscL.connect(merger, 0, 0);
      oscR.connect(merger, 0, 1);
      merger.connect(gain);
      oscL.start();
      oscR.start();
      soundNodeRef.current = [oscL, oscR];
    }

    return () => {
      if (soundNodeRef.current) {
        try {
          soundNodeRef.current.forEach((n) => n.stop && n.stop());
        } catch (_) {}
      }
    };
  }, [soundscape]);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume;
    }
  }, [volume]);

  const swapSuggestion = useMemo(() => {
    const activeHigh = activities.filter(
      (a) => currentConfig.activeIds.includes(a.id) && a.category === 'high'
    );
    if (activeHigh.length === 0) return null;
    const worst = [...activeHigh].sort((a, b) => b.drain - a.drain)[0];
    return {
      remove: worst,
      replaceWith: activities.find((a) => a.id === 'walk') || activities[0],
      estimatedGain: Math.round(worst.drain * 1.1 + 6),
    };
  }, [currentConfig.activeIds, activities]);


  const applyHabitSwap = () => {
    if (!swapSuggestion) return;
    const nextIds = currentConfig.activeIds
      .filter((id) => id !== swapSuggestion.remove.id)
      .concat(swapSuggestion.replaceWith.id);
    updateConfig({ activeIds: Array.from(new Set(nextIds)) });
  };

  const formatClock = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  };

  const liveTonicPercent = Math.min(100, activeSim.endTonic + liveRecoveryBonus);
  const soundscapes = [
    { id: 'off', label: 'Off' },
    { id: 'brown', label: 'Brown Noise' },
    { id: 'rain', label: 'Gentle Rain' },
    { id: 'binaural', label: '40Hz Binaural' },
  ];

  return h('div', { className: 'min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6' },
    h('div', { className: 'mx-auto max-w-7xl space-y-6' },

      // HEADER
      h('header', { className: 'flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 md:flex-row md:items-center md:justify-between' },
        h('div', null,
          h('div', { className: 'flex items-center gap-2' },
            h(Zap, { className: 'h-5 w-5 text-amber-400' }),
            h('h1', { className: 'text-lg font-bold tracking-tight text-white md:text-xl' },
              'Dopamine Stimulation & Tonic Baseline Visualizer'
            )
          ),
          h('p', { className: 'mt-0.5 text-xs text-slate-400' },
            'Model fast phasic spikes vs. slow tonic baseline floor to protect deep work capacity.'
          )
        ),
        h('div', { className: 'flex flex-wrap items-center gap-3' },
          h('div', { className: 'rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2' },
            h('div', { className: 'text-[10px] uppercase tracking-wider text-slate-400' }, 'Focus Score'),
            h('div', { className: 'text-lg font-bold text-indigo-400' }, activeSim.focusScore + ' / 100')
          ),
          h('div', { className: 'rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2' },
            h('div', { className: 'text-[10px] uppercase tracking-wider text-slate-400' }, 'Deep Work Recovery'),
            h('div', { className: 'text-lg font-bold ' + (activeSim.recoveryMinutes > 0 ? 'text-rose-400' : 'text-emerald-400') },
              activeSim.recoveryMinutes > 0 ? activeSim.recoveryMinutes + ' min needed' : 'Ready Now'
            )
          ),
          h('button', {
            onClick: () => setCompareMode(!compareMode),
            className: 'flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ' +
              (compareMode ? 'border-indigo-500 bg-indigo-500/20 text-indigo-300' : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-800')
          },
            h(Columns, { className: 'h-4 w-4' }),
            compareMode ? 'Comparing A vs B' : 'Compare Routines'
          )
        )
      ),

      // PRESETS & STREAK BAR
	  h('div', { className: 'flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-3' },
h('div', { className: 'flex flex-wrap items-center gap-2' },
h('span', { className: 'text-xs font-semibold text-slate-400 mr-1' }, 'Timeline Presets:'),
Object.entries(SESSION_PRESETS).map(([key, preset]) =>
h('button', {
key: key,
onClick: () => updateConfig({
activeIds: preset.activeIds,
sleepHours: preset.sleepHours,
lateScreens: preset.lateScreens,
caffeineHour: preset.caffeineHour,
pingsPerHour: preset.pingsPerHour,
audioDistraction: preset.audioDistraction,
flowBlock: preset.flowBlock,
usePlanner: false,
}),
className: 'rounded-lg border border-slate-700/80 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-500 hover:text-white transition'
}, preset.name)
)
),
h('div', { className: 'flex items-center gap-2' },
compareMode && h('div', { className: 'flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-xs' },
h('button', {
onClick: () => setEditingRoutine('A'),
className: 'rounded-md px-2.5 py-1 font-medium ' + (editingRoutine === 'A' ? 'bg-indigo-600 text-white' : 'text-slate-400')
}, 'Edit Routine A'),
h('button', {
onClick: () => setEditingRoutine('B'),
className: 'rounded-md px-2.5 py-1 font-medium ' + (editingRoutine === 'B' ? 'bg-indigo-600 text-white' : 'text-slate-400')
}, 'Edit Routine B')
),
h('div', { className: 'flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-xs' },
[1, 3, 7].map((d) =>
h('button', {
key: d,
onClick: () => updateConfig({ streakDays: d }),
className: 'rounded-md px-2.5 py-1 font-medium ' + (currentConfig.streakDays === d ? 'bg-slate-800 text-amber-400' : 'text-slate-400')
}, d + 'D View')
)
)
)
),
// MAIN 2-COLUMN GRID
h('div', { className: 'grid grid-cols-1 gap-6 lg:grid-cols-12' },
// LEFT COLUMN
h('div', { className: 'space-y-4 lg:col-span-7' },
h(DualDopamineGraphs, {
sim: activeSim,
compareSim: compareMode ? (editingRoutine === 'A' ? simB : simA) : null,
showCircadian: showCircadian,
label: compareMode ? 'Viewing Routine ' + editingRoutine + ' (Dashed = Routine ' + (editingRoutine === 'A' ? 'B' : 'A') + ')' : null
}),
// ALERTS & HABIT SWAP
h('div', { className: 'grid grid-cols-1 gap-3 sm:grid-cols-2' },
h('div', { className: 'rounded-xl border border-slate-800 bg-slate-900/70 p-3' },
h('div', { className: 'flex items-center gap-1.5 text-xs font-semibold text-amber-400' },
h(AlertTriangle, { className: 'h-4 w-4' }),
'Crash & Craving Windows'
),
activeSim.alerts.length > 0
? h('div', { className: 'mt-2 space-y-1 text-xs' },
activeSim.alerts.map((al, i) =>
h('div', { key: i, className: 'rounded bg-rose-950/40 px-2 py-1 text-rose-300' }, al.label)
)
)
: h('p', { className: 'mt-2 text-xs text-slate-400' }, 'No severe craving spikes detected on your current curve.')
),
h('div', { className: 'rounded-xl border border-slate-800 bg-slate-900/70 p-3' },
h('div', { className: 'flex items-center gap-1.5 text-xs font-semibold text-emerald-400' },
h(Sparkles, { className: 'h-4 w-4' }),
'Guided Habit-Swap Boost'
),
swapSuggestion
? h('div', { className: 'mt-2 space-y-2 text-xs' },
h('p', { className: 'text-slate-300' },
'Swap ',
h('span', { className: 'font-semibold text-rose-300' }, swapSuggestion.remove.name),
' for ',
h('span', { className: 'font-semibold text-emerald-300' }, swapSuggestion.replaceWith.name),
' to gain ',
h('span', { className: 'font-bold text-white' }, '+' + swapSuggestion.estimatedGain + ' pts'),
' focus stability.'
),
h('button', {
onClick: applyHabitSwap,
className: 'rounded-lg bg-emerald-600/20 border border-emerald-500/40 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-600/30'
}, 'Apply Swap')
)
: h('p', { className: 'mt-2 text-xs text-slate-400' }, 'Your active stack already avoids major high-spike drains.')
)
),
// POMODORO & SOUNDSCAPES
h('div', { className: 'rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3' },
h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
h('div', null,
h('h3', { className: 'text-sm font-bold text-white flex items-center gap-1.5' },
h(Clock, { className: 'h-4 w-4 text-indigo-400' }),
'Adaptive Pomodoro Optimizer & Live Timer'
),
h('p', { className: 'text-xs text-slate-400' },
'Recommended Ratio: ',
h('span', { className: 'text-indigo-300 font-semibold' }, pomodoroRec.workMin + 'm Focus / ' + pomodoroRec.breakMin + 'm Rest'),
' - ' + pomodoroRec.breakType
)
),
h('div', { className: 'flex items-center gap-1.5' },
h('span', { className: 'rounded-lg bg-slate-950 px-3 py-1.5 font-mono text-base font-bold text-white border border-slate-800' },
formatClock(secondsLeft)
),
h('button', {
onClick: () => setTimerRunning(!timerRunning),
className: 'rounded-lg bg-indigo-600 p-2 text-white hover:bg-indigo-500',
title: timerRunning ? 'Pause' : 'Start'
}, h(timerRunning ? Pause : Play, { className: 'h-4 w-4' })),
h('button', {
onClick: () => {
setTimerRunning(false);
setTimerPhase('work');
setSecondsLeft(pomodoroRec.workMin * 60);
},
className: 'rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-white',
title: 'Reset'
}, h(RotateCcw, { className: 'h-4 w-4' })),
h('button', {
onClick: () => setSpeedMultiplier((s) => (s === 1 ? 30 : 1)),
className: 'rounded-lg border px-2 py-1.5 text-xs font-medium ' +
(speedMultiplier > 1 ? 'border-amber-500 bg-amber-500/20 text-amber-300' : 'border-slate-700 bg-slate-800 text-slate-400')
},
h(FastForward, { className: 'h-3.5 w-3.5 inline mr-0.5' }),
speedMultiplier + 'x'
)
)
),
h('div', null,
h('div', { className: 'mb-1 flex justify-between text-[11px] text-slate-400' },
h('span', null, 'Phase: ', h('strong', { className: 'uppercase text-slate-200' }, timerPhase)),
h('span', null, 'Live Tonic Floor: ', h('strong', { className: 'text-emerald-400' }, liveTonicPercent + '%'))
),
h('div', { className: 'h-2 w-full overflow-hidden rounded-full bg-slate-800' },
h('div', {
className: 'h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300',
style: { width: liveTonicPercent + '%' }
})
)
),
h('div', { className: 'flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs' },
h('div', { className: 'flex flex-wrap items-center gap-1.5' },
h('span', { className: 'text-slate-400 mr-1' }, 'Focus Audio:'),
soundscapes.map((s) =>
h('button', {
key: s.id,
onClick: () => setSoundscape(s.id),
className: 'rounded-md px-2.5 py-1 font-medium transition ' +
(soundscape === s.id ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700')
}, s.label)
)
),
soundscape !== 'off' && h('div', { className: 'flex items-center gap-2' },
h(Volume2, { className: 'h-3.5 w-3.5 text-slate-400' }),
h('input', {
type: 'range', min: 0.02, max: 0.6, step: 0.02, value: volume,
onChange: (e) => setVolume(parseFloat(e.target.value)),
className: 'w-20 accent-indigo-500'
})
)
)
)
),
// RIGHT COLUMN
h(RightPanel, {
activities: activities,
setActivities: setActivities,
currentConfig: currentConfig,
updateConfig: updateConfig,
activeSim: activeSim,
showCircadian: showCircadian,
setShowCircadian: setShowCircadian
})
)
)
);
}