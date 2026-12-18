export const DEEP_WORK_THRESHOLD = 48;

export const DEFAULT_ACTIVITIES = [
  { id: 'reels', name: 'Reels / TikTok', category: 'high', spike: 88, drain: 14, icon: '📱' },
  { id: 'notifs', name: 'Notifications', category: 'high', spike: 65, drain: 8, icon: '🔔' },
  { id: 'youtube', name: 'YouTube Binge', category: 'high', spike: 75, drain: 11, icon: '▶️' },
  { id: 'twitter', name: 'Twitter / X', category: 'high', spike: 72, drain: 10, icon: '🐦' },
  { id: 'gaming', name: 'Video Games', category: 'high', spike: 82, drain: 12, icon: '🎮' },
  { id: 'junkfood', name: 'Junk Food / Sugar', category: 'high', spike: 78, drain: 11, icon: '🍩' },
  { id: 'shopping', name: 'Online Shopping', category: 'high', spike: 70, drain: 9, icon: '🛍️' },
  { id: 'adult', name: 'Adult Content', category: 'high', spike: 95, drain: 18, icon: '🔞' },

  { id: 'caffeine', name: 'Caffeine / Coffee', category: 'medium', spike: 48, drain: 4, icon: '☕' },
  { id: 'dms', name: 'Messages / DMs', category: 'medium', spike: 45, drain: 5, icon: '💬' },
  { id: 'music', name: 'Upbeat Music', category: 'medium', spike: 38, drain: 3, icon: '🎧' },
  { id: 'news', name: 'News Feeds', category: 'medium', spike: 50, drain: 6, icon: '📰' },
  { id: 'podcasts', name: 'Podcasts', category: 'medium', spike: 35, drain: 3, icon: '🎙️' },
  { id: 'emails', name: 'Emails', category: 'medium', spike: 42, drain: 4, icon: '📧' },
  { id: 'snacks', name: 'Snacks', category: 'medium', spike: 40, drain: 4, icon: '🥨' },
  { id: 'multitask', name: 'Multitasking', category: 'medium', spike: 52, drain: 7, icon: '🔀' },

  { id: 'breakfast', name: 'Protein Breakfast', category: 'low', spike: 18, drain: -2, icon: '🍳' },
  { id: 'walk', name: 'Silent Walk', category: 'low', spike: 15, drain: -4, icon: '🚶' },
  { id: 'reading', name: 'Reading a Book', category: 'low', spike: 20, drain: -3, icon: '📖' },
  { id: 'stretching', name: 'Stretching', category: 'low', spike: 14, drain: -3, icon: '🧘' },
  { id: 'sunlight', name: 'Morning Sunlight', category: 'low', spike: 22, drain: -6, icon: '☀️' },
  { id: 'water', name: 'Hydration / Water', category: 'low', spike: 10, drain: -1, icon: '💧' },
  { id: 'workout', name: 'Intense Workout', category: 'low', spike: 35, drain: -8, icon: '🏋️' },

  { id: 'wall', name: 'Stared at a Wall', category: 'antidote', spike: 2, drain: -11, icon: '🧱' },
  { id: 'silence', name: 'Sat in Silence', category: 'antidote', spike: 3, drain: -10, icon: '🤫' },
  { id: 'coldshower', name: 'Cold Shower', category: 'antidote', spike: 40, drain: -13, icon: '🧊' },
  { id: 'breathwork', name: 'Breathwork', category: 'antidote', spike: 5, drain: -9, icon: '🌬️' },
  { id: 'meditation', name: 'Meditation', category: 'antidote', spike: 4, drain: -10, icon: '🪷' },
  { id: 'journaling', name: 'Journaling', category: 'antidote', spike: 10, drain: -7, icon: '✍️' },
  { id: 'nap', name: '20-Min NSDR / Nap', category: 'antidote', spike: 2, drain: -12, icon: '😴' },
];

export const SESSION_PRESETS = {
  doomscroll: {
    name: 'Morning Doomscroll',
    activeIds: ['reels', 'notifs', 'twitter', 'caffeine', 'junkfood'],
    sleepHours: 5.5,
    lateScreens: true,
    caffeineHour: 15,
    pingsPerHour: 24,
    audioDistraction: 70,
    flowBlock: false,
  },
  deepwork: {
    name: 'Deep Work Morning',
    activeIds: ['sunlight', 'water', 'breakfast', 'caffeine', 'meditation'],
    sleepHours: 8,
    lateScreens: false,
    caffeineHour: 9,
    pingsPerHour: 0,
    audioDistraction: 0,
    flowBlock: true,
  },
  balanced: {
    name: 'Balanced Workday',
    activeIds: ['caffeine', 'emails', 'music', 'walk', 'breathwork', 'reading'],
    sleepHours: 7.5,
    lateScreens: false,
    caffeineHour: 10,
    pingsPerHour: 8,
    audioDistraction: 25,
    flowBlock: true,
  },
  detox: {
    name: 'Dopamine Detox',
    activeIds: ['coldshower', 'wall', 'silence', 'journaling', 'walk', 'water'],
    sleepHours: 8.5,
    lateScreens: false,
    caffeineHour: null,
    pingsPerHour: 0,
    audioDistraction: 0,
    flowBlock: true,
  },
};

export const ENVIRONMENT_PRESETS = [
  { id: 'other_room', name: 'Phone in Another Room', pings: 0, audio: 5, flow: true, temptation: 0 },
  { id: 'library', name: 'Library / Quiet Studio', pings: 2, audio: 10, flow: true, temptation: 2 },
  { id: 'coffeeshop', name: 'Coffee Shop', pings: 6, audio: 40, flow: true, temptation: 5 },
  { id: 'open_office', name: 'Open Office', pings: 18, audio: 65, flow: false, temptation: 8 },
  { id: 'bed_couch', name: 'Bed / Couch', pings: 22, audio: 50, flow: false, temptation: 15 },
];

export const BENCHMARKS = [
  { label: 'Passive Variable Reward (Scrolling, Slots)', category: 'high', spike: 85, drain: 14 },
  { label: 'Moderate Steady Novelty (Podcasts, News)', category: 'medium', spike: 42, drain: 4 },
  { label: 'Effortful Baseline Builder (Workout, Reading)', category: 'low', spike: 20, drain: -5 },
  { label: 'Deep Stillness / Antidote (Meditation, Cold)', category: 'antidote', spike: 5, drain: -11 },
];

export function runSimulation(config, allActivities) {
  const {
    activeIds, tolerance, sleepHours, lateScreens, caffeineHour,
    pingsPerHour, audioDistraction, flowBlock, socialTime,
    streakDays, planner, usePlanner, envTemptation, soundscapeActive,
  } = config;

  const totalSteps = streakDays * 24;
  const phasicSeries = [];
  const tonicSeries = [];
  const circadianSeries = [];
  const alerts = [];

  const sleepFactor = ((sleepHours - 4) / 5) * 28;
  const screenPenalty = lateScreens ? 9 : 0;
  let tonic = Math.max(25, Math.min(88, 46 + sleepFactor - screenPenalty));

  const effectiveAudio = soundscapeActive ? Math.max(0, audioDistraction - 45) : audioDistraction;

  for (let step = 0; step < totalSteps; step++) {
    const hourOfDay = step % 24;
    const dayIndex = Math.floor(step / 24);

    let circadian = 0;
    if (hourOfDay >= 7 && hourOfDay <= 12) circadian = 6;
    else if (hourOfDay >= 14 && hourOfDay <= 16) circadian = -8;
    else if (hourOfDay >= 22 || hourOfDay <= 5) circadian = -5;

    if (hourOfDay === 6 && step > 0) {
      const recovery = ((sleepHours - 4) / 5) * 24 - (lateScreens ? 7 : 0);
      let cafSleepPenalty = 0;
      if (caffeineHour !== null && caffeineHour >= 14) {
        cafSleepPenalty = (caffeineHour - 13) * 1.8;
      }
      tonic = Math.min(90, Math.max(20, tonic + recovery - cafSleepPenalty));
    }

    let stepIds = activeIds;
    if (usePlanner) {
      if (hourOfDay >= 6 && hourOfDay < 12) stepIds = planner.morning;
      else if (hourOfDay >= 12 && hourOfDay < 18) stepIds = planner.afternoon;
      else if (hourOfDay >= 18 && hourOfDay < 23) stepIds = planner.evening;
      else stepIds = [];
    }

    const activeItems = allActivities.filter((a) => stepIds.includes(a.id));

    let phasic = 12;
    let netDrain = 0;

    if (hourOfDay >= 6 && hourOfDay <= 23) {
      activeItems.forEach((item, idx) => {
        const rhythm = (step + idx) % 2 === 0 ? 1 : 0.45;
        const rawSpike = item.spike * tolerance * rhythm;
        phasic = Math.max(phasic, rawSpike);

        const drainImpact = item.drain > 0
          ? item.drain * (2 - tolerance) * 0.28
          : item.drain * 0.32;
        netDrain += drainImpact;
      });

      const pingSpike = Math.min(45, pingsPerHour * 1.5);
      if (pingsPerHour > 0 && step % 2 === 1) {
        phasic = Math.max(phasic, 18 + pingSpike);
      }
      const distractionDrag = pingsPerHour * 0.14 + effectiveAudio * 0.035 + envTemptation * 0.12;
      netDrain += distractionDrag;

      if (caffeineHour !== null && hourOfDay >= caffeineHour) {
        const hoursSince = hourOfDay - caffeineHour;
        const cafLevel = 100 * Math.pow(0.5, hoursSince / 5);
        phasic += cafLevel * 0.15;
        circadian += cafLevel * 0.06;
      }

      if (flowBlock && pingsPerHour <= 4 && hourOfDay >= 8 && hourOfDay <= 17) {
        netDrain -= 2.2;
      }
      if (socialTime && hourOfDay >= 17 && hourOfDay <= 21) {
        netDrain -= 1.8;
      }

      const streakMultiplier = 1 + dayIndex * 0.06;
      tonic = Math.max(10, Math.min(95, tonic - netDrain * streakMultiplier));

      if (tonic < DEEP_WORK_THRESHOLD - 8 && phasic > 55 && dayIndex === 0) {
        alerts.push({
          hour: hourOfDay,
          label: hourOfDay + ':00 — High Craving Risk (Low floor + sharp spike drop)',
        });
      }
    } else {
      phasic = 6;
    }

    const effectiveTonic = Math.max(8, Math.min(96, tonic + circadian));
    phasicSeries.push(Math.round(phasic));
    tonicSeries.push(Math.round(effectiveTonic));
    circadianSeries.push(Math.round(50 + circadian * 1.5));
  }

  const endTonic = tonicSeries[tonicSeries.length - 1] || 50;
  const avgTonic = Math.round(tonicSeries.reduce((a, b) => a + b, 0) / tonicSeries.length);
  const peakPhasic = Math.max(...phasicSeries);
  const focusScore = Math.max(0, Math.min(100, Math.round(avgTonic * 1.05 - (peakPhasic > 80 ? 8 : 0))));
  const deficit = Math.max(0, DEEP_WORK_THRESHOLD - endTonic);
  const recoveryMinutes = deficit === 0 ? 0 : Math.round(deficit * 3.8);

  return {
    phasicSeries, tonicSeries, circadianSeries,
    endTonic, avgTonic, peakPhasic, focusScore, recoveryMinutes,
    alerts: alerts.slice(0, 3),
  };
}
