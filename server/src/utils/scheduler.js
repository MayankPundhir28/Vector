export const BLOCK_MINUTES = 30;
const MAX_DAYS = 730;

/**
 * Splits the available 30-minute blocks between topics by weight
 * (6 - weaknessRating) and spreads them across the days.
 *
 * topics:        [{ id, weaknessRating, doneMinutes? }]
 * days:          [Date]
 * dailyMinutes:  study time per day
 * usedToday:     minutes already completed on days[0]
 *
 * Returns [{ topicId, scheduledAt, duration }].
 */
export function buildSchedule({ topics, days, dailyMinutes, usedToday = 0 }) {
  const studyDays = days.slice(0, MAX_DAYS);
  const capacity = studyDays.map((_, i) => {
    const minutes = i === 0 ? dailyMinutes - usedToday : dailyMinutes;
    return Math.max(0, Math.floor(minutes / BLOCK_MINUTES));
  });
  const totalBlocks = capacity.reduce((a, b) => a + b, 0);
  if (topics.length === 0 || totalBlocks === 0) return [];

  const blocks = allocate(topics, totalBlocks);

  // Smooth weighted round robin, so topics are interleaved instead of bunched.
  const queue = topics.map((t) => ({ id: t.id, total: blocks.get(t.id), left: blocks.get(t.id), credit: 0 }));
  const sessions = [];

  studyDays.forEach((day, i) => {
    const today = new Map();
    for (let b = 0; b < capacity[i]; b++) {
      const active = queue.filter((q) => q.left > 0);
      if (active.length === 0) break;
      const sum = active.reduce((a, q) => a + q.total, 0);
      active.forEach((q) => (q.credit += q.total));
      const next = active.reduce((best, q) => (q.credit > best.credit ? q : best));
      next.credit -= sum;
      next.left -= 1;
      today.set(next.id, (today.get(next.id) ?? 0) + BLOCK_MINUTES);
    }
    for (const [topicId, duration] of today) {
      sessions.push({ topicId, scheduledAt: day, duration });
    }
  });

  return sessions;
}

// How many blocks each topic gets. Time already completed counts towards a topic's share.
function allocate(topics, totalBlocks) {
  const items = topics.map((t) => ({
    id: t.id,
    weight: 6 - t.weaknessRating,
    done: (t.doneMinutes ?? 0) / BLOCK_MINUTES,
    blocks: 0,
  }));
  // Weakest first, so they win ties and get covered when time is very short.
  items.sort((a, b) => b.weight - a.weight);

  let remaining = totalBlocks;

  // Every untouched topic gets at least one block.
  for (const item of items) {
    if (remaining === 0) break;
    if (item.done === 0) {
      item.blocks = 1;
      remaining--;
    }
  }

  // Each further block goes to the topic furthest behind its weighted share.
  while (remaining > 0) {
    const next = items.reduce((best, item) =>
      (item.done + item.blocks + 1) / item.weight < (best.done + best.blocks + 1) / best.weight ? item : best,
    );
    next.blocks++;
    remaining--;
  }

  return new Map(items.map((i) => [i.id, i.blocks]));
}
