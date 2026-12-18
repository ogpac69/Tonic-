import React, { useState } from 'react';
import { Plus, Copy, Check } from 'lucide-react';
import { ENVIRONMENT_PRESETS, BENCHMARKS, DEEP_WORK_THRESHOLD } from './data';

const h = React.createElement;

export default function RightPanel({
  activities,
  setActivities,
  currentConfig,
  updateConfig,
  activeSim,
  showCircadian,
  setShowCircadian
}) {
  const [activeTab, setActiveTab] = useState('toggles');
  const [copiedSummary, setCopiedSummary] = useState(false);

  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState('medium');
  const [customSpike, setCustomSpike] = useState(45);
  const [customDrain, setCustomDrain] = useState(5);

  const toggleActivity = (id) => {
    const exists = currentConfig.activeIds.includes(id);
    const nextIds = exists
      ? currentConfig.activeIds.filter((x) => x !== id)
      : [...currentConfig.activeIds, id];
    updateConfig({ activeIds: nextIds, usePlanner: false });
  };

  const addCustomActivity = (e) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const newAct = {
      id: 'custom_' + Date.now(),
      name: customName.trim(),
      category: customCategory,
      spike: Number(customSpike),
      drain: customCategory === 'antidote' ? -Math.abs(Number(customDrain)) : Number(customDrain),
      icon: '✨',
    };
    setActivities((prev) => [...prev, newAct]);
    updateConfig({ activeIds: [...currentConfig.activeIds, newAct.id] });
    setCustomName('');
  };

  const copySummaryText = () => {
    const names = activities
      .filter((a) => currentConfig.activeIds.includes(a.id))
      .map((a) => a.name)
      .join(', ');
    const text = [
      'Dopamine & Focus Lab Summary',
      'Focus Score: ' + activeSim.focusScore + '/100',
      'Ending Tonic Baseline: ' + activeSim.endTonic + '% (Threshold: ' + DEEP_WORK_THRESHOLD + '%)',
      'Recovery Needed: ' + activeSim.recoveryMinutes + ' mins',
      'Active Habits: ' + (names || 'None')
    ].join('\n');
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const tabs = [
    { id: 'toggles', label: 'Stimuli & Antidotes' },
    { id: 'bio', label: 'Sleep & Environment' },
    { id: 'planner', label: 'Day Planner' },
    { id: 'custom', label: '+ Custom' },
    { id: 'summary', label: 'Summary Card' },
  ];

  const groups = [
    { key: 'high', title: 'High Stimulation (Fast Spike, Steep Drain)', badge: 'text-rose-400' },
    { key: 'medium', title: 'Medium Stimulation (Moderate Load)', badge: 'text-amber-400' },
    { key: 'low', title: 'Low Stimulation (Steady Baseline)', badge: 'text-sky-400' },
    { key: 'antidote', title: 'The Antidote (Baseline Recovery)', badge: 'text-emerald-400' },
  ];

  const toleranceOptions = [
    { val: 1, label: 'Day 1 (Fresh)' },
    { val: 0.78, label: 'Week 2' },
    { val: 0.58, label: 'Month 1' },
  ];

  return h('div', { className: 'rounded-2xl border border-slate-800 bg-slate-900/70 p-4 lg:col-span-5 space-y-4' },
    // Tab Bar
    h('div', { className: 'flex flex-wrap gap-1 rounded-xl bg-slate-950 p-1 text-xs' },
      tabs.map((tab) =>
        h('button', {
          key: tab.id,
          onClick: () => setActiveTab(tab.id),
          className: 'flex-1 rounded-lg px-2.5 py-1.5 font-medium transition ' +
            (activeTab === tab.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200')
        }, tab.label)
      )
    ),

    // Tab 1: Toggles
    activeTab === 'toggles' && h('div', { className: 'space-y-4 max-h-[640px] overflow-y-auto pr-1' },
      groups.map((group) =>
        h('div', { key: group.key },
          h('div', { className: 'mb-2 text-[11px] font-bold uppercase tracking-wider ' + group.badge }, group.title),
          h('div', { className: 'grid grid-cols-2 gap-2' },
            activities.filter((a) => a.category === group.key).map((item) => {
              const active = currentConfig.activeIds.includes(item.id);
              return h('button', {
                key: item.id,
                onClick: () => toggleActivity(item.id),
                className: 'flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ' +
                  (active ? 'border-indigo-500 bg-indigo-500/15 text-white' : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200')
              },
                h('span', { className: 'truncate font-medium' },
                  h('span', { className: 'mr-1.5' }, item.icon),
                  item.name
                ),
                h('span', { className: 'h-2.5 w-2.5 rounded-full flex-shrink-0 ' + (active ? 'bg-indigo-400' : 'bg-slate-700') })
              );
            })
          )
        )
      )
    ),

    // Tab 2: Sleep & Environment
    activeTab === 'bio' && h('div', { className: 'space-y-4 text-xs' },
      h('div', null,
        h('div', { className: 'mb-1.5 font-semibold text-slate-300' }, 'Workspace & Environment Preset'),
        h('div', { className: 'grid grid-cols-2 gap-1.5' },
          ENVIRONMENT_PRESETS.map((env) =>
            h('button', {
              key: env.id,
              onClick: () => updateConfig({
                pingsPerHour: env.pings,
                audioDistraction: env.audio,
                flowBlock: env.flow,
                envTemptation: env.temptation,
              }),
              className: 'rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-left text-slate-300 hover:border-indigo-500'
            }, env.name)
          )
        )
      ),

      h('div', { className: 'space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3' },
        h('div', null,
          h('div', { className: 'flex justify-between text-slate-300' },
            h('span', null, 'Notification Pings / Hour'),
            h('span', { className: 'font-bold text-amber-400' }, currentConfig.pingsPerHour + ' pings')
          ),
          h('input', {
            type: 'range', min: 0, max: 30, value: currentConfig.pingsPerHour,
            onChange: (e) => updateConfig({ pingsPerHour: Number(e.target.value) }),
            className: 'mt-1 w-full accent-indigo-500'
          })
        ),
        h('div', null,
          h('div', { className: 'flex justify-between text-slate-300' },
            h('span', null, 'Background Audio Distraction'),
            h('span', { className: 'font-bold text-amber-400' }, currentConfig.audioDistraction + '%')
          ),
          h('input', {
            type: 'range', min: 0, max: 100, value: currentConfig.audioDistraction,
            onChange: (e) => updateConfig({ audioDistraction: Number(e.target.value) }),
            className: 'mt-1 w-full accent-indigo-500'
          })
        )
      ),

      h('div', { className: 'space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3' },
        h('div', null,
          h('div', { className: 'flex justify-between text-slate-300' },
            h('span', null, "Last Night's Sleep Duration"),
            h('span', { className: 'font-bold text-sky-400' }, currentConfig.sleepHours + ' hrs')
          ),
          h('input', {
            type: 'range', min: 4, max: 9, step: 0.5, value: currentConfig.sleepHours,
            onChange: (e) => updateConfig({ sleepHours: Number(e.target.value) }),
            className: 'mt-1 w-full accent-sky-500'
          })
        ),
        h('div', { className: 'flex items-center justify-between' },
          h('span', { className: 'text-slate-300' }, 'Late-Night Screen Exposure'),
          h('input', {
            type: 'checkbox', checked: currentConfig.lateScreens,
            onChange: (e) => updateConfig({ lateScreens: e.target.checked }),
            className: 'h-4 w-4 accent-indigo-500'
          })
        ),
        h('div', { className: 'flex items-center justify-between' },
          h('span', { className: 'text-slate-300' }, 'Show Circadian Rhythm Overlay'),
          h('input', {
            type: 'checkbox', checked: showCircadian,
            onChange: (e) => setShowCircadian(e.target.checked),
            className: 'h-4 w-4 accent-sky-500'
          })
        )
      ),

      h('div', { className: 'space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3' },
        h('div', null,
          h('div', { className: 'flex justify-between text-slate-300' },
            h('span', null, 'Last Caffeine Intake (5h Half-Life)'),
            h('span', { className: 'font-bold text-amber-400' },
              currentConfig.caffeineHour === null ? 'None' : currentConfig.caffeineHour + ':00'
            )
          ),
          h('input', {
            type: 'range', min: 6, max: 19, value: currentConfig.caffeineHour ?? 9,
            onChange: (e) => updateConfig({ caffeineHour: Number(e.target.value) }),
            className: 'mt-1 w-full accent-amber-500'
          })
        ),
        h('div', null,
          h('span', { className: 'mb-1 block text-slate-300' }, 'Receptor Tolerance / Habituation'),
          h('div', { className: 'grid grid-cols-3 gap-1.5' },
            toleranceOptions.map((t) =>
              h('button', {
                key: t.val,
                onClick: () => updateConfig({ tolerance: t.val }),
                className: 'rounded-lg py-1.5 font-medium ' +
                  (currentConfig.tolerance === t.val ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400')
              }, t.label)
            )
          )
        ),
        h('div', { className: 'flex items-center justify-between pt-1' },
          h('span', { className: 'text-slate-300' }, '90-Min Deep Work Flow Multiplier'),
          h('input', {
            type: 'checkbox', checked: currentConfig.flowBlock,
            onChange: (e) => updateConfig({ flowBlock: e.target.checked }),
            className: 'h-4 w-4 accent-emerald-500'
          })
        )
      )
    ),
// Tab 3: Day Planner
activeTab === 'planner' && h('div', { className: 'space-y-3 text-xs' },
h('div', { className: 'flex items-center justify-between rounded-xl bg-slate-950 p-2.5 border border-slate-800' },
h('span', { className: 'text-slate-300 font-medium' }, 'Use Time-Block Schedule Mode'),
h('input', {
type: 'checkbox', checked: currentConfig.usePlanner,
onChange: (e) => updateConfig({ usePlanner: e.target.checked }),
className: 'h-4 w-4 accent-indigo-500'
})
),
['morning', 'afternoon', 'evening'].map((block) =>
h('div', { key: block, className: 'rounded-xl border border-slate-800 bg-slate-950/70 p-3' },
h('div', { className: 'mb-2 font-bold uppercase tracking-wider text-indigo-400' }, block + ' Block'),
h('div', { className: 'flex flex-wrap gap-1.5' },
activities.slice(0, 18).map((act) => {
const selected = currentConfig.planner[block].includes(act.id);
return h('button', {
key: act.id,
onClick: () => {
const curr = currentConfig.planner[block];
const next = selected ? curr.filter((x) => x !== act.id) : [...curr, act.id];
updateConfig({ usePlanner: true, planner: { ...currentConfig.planner, [block]: next } });
},
className: 'rounded-md px-2 py-1 text-[11px] transition ' +
(selected ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200')
}, act.icon + ' ' + act.name);
})
)
)
)
),
// Tab 4: Custom Activity Builder
activeTab === 'custom' && h('form', { onSubmit: addCustomActivity, className: 'space-y-3 text-xs' },
h('div', { className: 'rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-2' },
h('div', { className: 'font-semibold text-slate-200' }, 'Quick Calibration Benchmarks'),
h('p', { className: 'text-slate-400' }, 'Pick how your habit feels to auto-fill spike & recovery values:'),
h('div', { className: 'space-y-1.5' },
BENCHMARKS.map((b, idx) =>
h('button', {
type: 'button', key: idx,
onClick: () => {
setCustomCategory(b.category);
setCustomSpike(b.spike);
setCustomDrain(Math.abs(b.drain));
},
className: 'w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-left text-slate-300 hover:border-indigo-500'
}, b.label)
)
)
),
h('div', null,
h('div', { className: 'mb-1 text-slate-300' }, 'Activity Name'),
h('input', {
type: 'text', required: true,
placeholder: 'e.g., Doomscrolling Reddit, Piano Practice...',
value: customName,
onChange: (e) => setCustomName(e.target.value),
className: 'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-indigo-500 focus:outline-none'
})
),
h('div', { className: 'grid grid-cols-2 gap-2' },
h('div', null,
h('div', { className: 'mb-1 text-slate-300' }, 'Phasic Spike (' + customSpike + '%)'),
h('input', {
type: 'range', min: 1, max: 100, value: customSpike,
onChange: (e) => setCustomSpike(e.target.value),
className: 'w-full accent-amber-500'
})
),
h('div', null,
h('div', { className: 'mb-1 text-slate-300' },
customCategory === 'antidote' ? 'Baseline Boost (+' + customDrain + ')' : 'Baseline Drain (-' + customDrain + ')'
),
h('input', {
type: 'range', min: 1, max: 20, value: customDrain,
onChange: (e) => setCustomDrain(e.target.value),
className: 'w-full accent-indigo-500'
})
)
),
h('button', {
type: 'submit',
className: 'flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-500'
},
h(Plus, { className: 'h-4 w-4' }),
'Add Custom Habit to Simulator'
)
),
// Tab 5: Summary Card & Reset Protocol
activeTab === 'summary' && h('div', { className: 'space-y-4 text-xs' },
h('div', { className: 'rounded-xl border border-indigo-500/30 bg-gradient-to-br from-slate-900 to-indigo-950/40 p-4 space-y-2' },
h('div', { className: 'flex items-center justify-between' },
h('span', { className: 'font-bold text-indigo-300 uppercase tracking-wider' }, 'Routine Snapshot'),
h('button', {
onClick: copySummaryText,
className: 'flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-white hover:bg-indigo-500'
},
h(copiedSummary ? Check : Copy, { className: 'h-3.5 w-3.5' }),
copiedSummary ? 'Copied!' : 'Copy Card'
)
),
h('div', { className: 'grid grid-cols-3 gap-2 pt-2' },
h('div', { className: 'rounded-lg bg-slate-950/80 p-2' },
h('div', { className: 'text-slate-400' }, 'Focus Score'),
h('div', { className: 'text-base font-bold text-white' }, activeSim.focusScore + '/100')
),
h('div', { className: 'rounded-lg bg-slate-950/80 p-2' },
h('div', { className: 'text-slate-400' }, 'Ending Floor'),
h('div', { className: 'text-base font-bold text-emerald-400' }, activeSim.endTonic + '%')
),
h('div', { className: 'rounded-lg bg-slate-950/80 p-2' },
h('div', { className: 'text-slate-400' }, 'Recovery'),
h('div', { className: 'text-base font-bold text-amber-400' }, activeSim.recoveryMinutes + 'm')
)
)
),
h('div', { className: 'rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-2' },
h('div', { className: 'font-bold text-emerald-400' },
activeSim.endTonic < DEEP_WORK_THRESHOLD
? 'Burnout Detected: 24-Hour Reset Protocol'
: 'Maintenance Protocol (Baseline Healthy)'
),
h('div', { className: 'space-y-1.5 text-slate-300' },
h('div', null, '07:30 AM — 10-15 min outdoor sunlight + 500ml water before checking phone.'),
h('div', null, '09:00 AM — Delay caffeine 90 mins after waking; enter 90-min phone-free focus block.'),
h('div', null, '02:30 PM — Counter circadian dip with 15-min silent walk or NSDR rest.'),
h('div', null, '09:30 PM — Hard screen cutoff 60 mins before bed to maximize receptor recovery.')
)
)
)
);
}