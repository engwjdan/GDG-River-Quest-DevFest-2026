// Competition & Global Leaderboard helpers (pure formatting + platform lib sync).
// Never fabricates fake players or fake scores.

export const COMPETITION_STATUS_LABELS = {
  waiting: { text: 'في الانتظار', color: '#f59e0b' },
  active: { text: 'مباشر الآن', color: '#22c55e' },
  paused: { text: 'متوقف مؤقتاً', color: '#eab308' },
  finished: { text: 'انتهت المسابقة', color: '#ef4444' },
};

export function getCompetitionStatusInfo(status) {
  return COMPETITION_STATUS_LABELS[status] || COMPETITION_STATUS_LABELS.active;
}

export function formatCountdown(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

/**
 * Normalize & sort real leaderboard entries from lib.getTopNEntriesFromLeaderboard.
 * Deduplicates by userId/playerId keeping highest score, sorts descending, caps to 10.
 */
export function normalizeLeaderboard(entries = []) {
  if (!Array.isArray(entries)) return [];
  const byUser = new Map();
  for (const e of entries) {
    if (!e || typeof e.score !== 'number') continue;
    const key = e.userId || e.playerId || e.username || e.nickname || JSON.stringify(e);
    const prev = byUser.get(key);
    if (!prev || e.score > prev.score) {
      byUser.set(key, {
        id: key,
        nickname: e.nickname || e.username || e.displayName || 'لاعب',
        score: e.score,
        avatar: e.avatarUrl || '',
        stages: e.completedStages ?? null,
        achievements: e.achievementsCount ?? null,
        isCurrentUser: Boolean(e.isCurrentUser),
      });
    }
  }
  return [...byUser.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));
}

export async function fetchTopLeaderboard() {
  try {
    if (window.lib && typeof lib.getTopNEntriesFromLeaderboard === 'function') {
      const res = await lib.getTopNEntriesFromLeaderboard(10);
      return {
        ok: true,
        synced: true,
        entries: normalizeLeaderboard(res && res.entries ? res.entries : []),
        userRank: res && res.userRank != null ? res.userRank : null,
      };
    }
  } catch (err) {
    return { ok: false, synced: false, entries: [], userRank: null, error: String(err && err.message || err) };
  }
  return { ok: false, synced: false, entries: [], userRank: null, error: 'unavailable' };
}

export async function submitVerifiedScore(score, lastSubmittedScore = 0) {
  if (typeof score !== 'number' || score <= 0 || score <= lastSubmittedScore) {
    return { submitted: false, duplicate: score <= lastSubmittedScore && score > 0, synced: false };
  }
  try {
    if (window.lib && typeof lib.addPlayerScoreToLeaderboard === 'function') {
      const res = await lib.addPlayerScoreToLeaderboard(score, 10);
      return {
        submitted: true,
        duplicate: false,
        synced: true,
        entries: normalizeLeaderboard(res && res.entries ? res.entries : []),
        userRank: res && res.userRank != null ? res.userRank : null,
      };
    }
  } catch (err) {
    return { submitted: false, duplicate: false, synced: false, error: String(err && err.message || err) };
  }
  return { submitted: false, duplicate: false, synced: false };
}
