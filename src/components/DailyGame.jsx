import { useEffect, useMemo, useState } from 'react';
import { places } from '../data/places';

const STORAGE_KEY = 'naatilevide-daily-game';

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey() {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTimeUntilMidnight() {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const diff = Math.max(0, Math.floor((next - now) / 1000));
  const h = String(Math.floor(diff / 3600)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const s = String(diff % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function hashDate(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getDailyRound(seedStr) {
  const seed = hashDate(seedStr);
  const targetIndex = seed % places.length;
  const target = places[targetIndex];
  const others = places.filter((p) => p.id !== target.id);
  const picks = [target];
  const step = (seed % 17) + 3;
  while (picks.length < 4 && others.length > 0) {
    const idx = (seed + picks.length * step * 13) % others.length;
    picks.push(others.splice(idx, 1)[0]);
  }
  for (let i = picks.length - 1; i > 0; i--) {
    const j = (seed + i * 31) % (i + 1);
    [picks[i], picks[j]] = [picks[j], picks[i]];
  }
  return { target, options: picks };
}

function maskPlaceName(text, name) {
  if (!text || !name) return text;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.replace(new RegExp(escaped, 'gi'), '••••••');
}

function getRank(points) {
  if (points >= 1000) return 'Kerala Legend';
  if (points >= 500) return 'Ghats Explorer';
  if (points >= 200) return 'Backwater Scout';
  return 'Curious Traveller';
}

function readGameState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      return {
        streak: raw.streak || 0,
        points: raw.points || 0,
        unlockedIds: Array.isArray(raw.unlockedIds) ? raw.unlockedIds : [],
        lastPlayedDate: raw.lastPlayedDate || null,
        dailyResult: raw.dailyResult || null,
      };
    }
  } catch {
    // ignore
  }
  return {
    streak: 0,
    points: 0,
    unlockedIds: [],
    lastPlayedDate: null,
    dailyResult: null,
  };
}

export default function DailyGame({ onOpenPlace, onShowToast }) {
  const todayKey = useMemo(() => getTodayKey(), []);
  const yesterdayKey = useMemo(() => getYesterdayKey(), []);

  const [gameState, setGameState] = useState(() => readGameState());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [eliminatedIds, setEliminatedIds] = useState([]);
  const [lifelineUsed, setLifelineUsed] = useState(false);
  const [countdown, setCountdown] = useState(() => getTimeUntilMidnight());

  const dailyRound = useMemo(() => getDailyRound(`naatilevide-${todayKey}`), [todayKey]);

  const dailyGuesses =
    gameState.dailyResult?.date === todayKey ? gameState.dailyResult.guesses : [];
  const dailyWon = dailyGuesses.includes(dailyRound.target.id);
  const dailyLost = !dailyWon && dailyGuesses.length >= 3;
  const dailyFinished = dailyWon || dailyLost;

  useEffect(() => {
    if (dailyFinished) {
      const t = setInterval(() => setCountdown(getTimeUntilMidnight()), 1000);
      return () => clearInterval(t);
    }
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [dailyFinished]);

  const saveState = (next) => {
    setGameState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const handleDailyGuess = (placeId) => {
    if (dailyFinished || dailyGuesses.includes(placeId) || eliminatedIds.includes(placeId)) return;

    const nextGuesses = [...dailyGuesses, placeId];
    const isWin = placeId === dailyRound.target.id;
    const isDone = isWin || nextGuesses.length >= 3;

    let nextStreak = gameState.streak || 0;
    let nextPoints = gameState.points || 0;
    let nextLastDate = gameState.lastPlayedDate;
    let nextUnlocked = gameState.unlockedIds || [];

    if (isDone && gameState.lastPlayedDate !== todayKey) {
      if (isWin) {
        const base = nextGuesses.length === 1 ? 100 : nextGuesses.length === 2 ? 70 : 40;
        const speedBonus = elapsedSec <= 15 ? 30 : 0;
        const lifelinePenalty = lifelineUsed ? 20 : 0;
        nextPoints += Math.max(20, base + speedBonus - lifelinePenalty);
        nextStreak = gameState.lastPlayedDate === yesterdayKey ? nextStreak + 1 : 1;
        if (!nextUnlocked.includes(dailyRound.target.id)) {
          nextUnlocked = [...nextUnlocked, dailyRound.target.id];
        }
      } else {
        nextPoints += 10;
        nextStreak = 0;
      }
      nextLastDate = todayKey;
    }

    saveState({
      ...gameState,
      streak: nextStreak,
      points: nextPoints,
      unlockedIds: nextUnlocked,
      lastPlayedDate: nextLastDate,
      dailyResult: {
        date: todayKey,
        guesses: nextGuesses,
        won: isWin,
      },
    });
  };

  const useFiftyFifty = () => {
    if (lifelineUsed || dailyFinished) return;
    const wrongOpts = dailyRound.options.filter(
      (o) => o.id !== dailyRound.target.id && !dailyGuesses.includes(o.id)
    );
    const toRemove = wrongOpts.slice(0, 2).map((o) => o.id);
    setEliminatedIds(toRemove);
    setLifelineUsed(true);
    onShowToast('50/50 used: 2 wrong options removed');
  };

  const handleShareScore = async () => {
    const scoreText = dailyWon ? `Solved in ${dailyGuesses.length}/3` : 'Missed today';
    const text = `Naatilevide? Daily (${todayKey})\n${scoreText} · ${gameState.streak}-day streak · ${gameState.points} pts\nPlay at https://www.naatilevide.in/`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Naatilevide? Daily Challenge', text });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        onShowToast('Score copied to clipboard!');
      }
    } catch {
      // ignore
    }
  };

  const unlockedCount = (gameState.unlockedIds || []).length;
  const passportPct = Math.round((unlockedCount / places.length) * 100);
  const rank = getRank(gameState.points || 0);
  const livesLeft = Math.max(0, 3 - dailyGuesses.filter((id) => id !== dailyRound.target.id).length);

  return (
    <div className="daily-game-wrap">
      {/* Top Stats Strip */}
      <div className="game-stats-strip">
        <div className="game-stat-pill">
          <small>Streak</small>
          <strong>{gameState.streak || 0} days</strong>
        </div>
        <div className="game-stat-pill">
          <small>Points</small>
          <strong>{gameState.points || 0} pts</strong>
        </div>
        <div className="game-stat-pill">
          <small>Rank</small>
          <strong>{rank}</strong>
        </div>
      </div>

      {/* Kerala Passport Progress */}
      <div className="passport-bar-card">
        <div className="passport-bar-head">
          <span>Kerala Passport</span>
          <strong>
            {unlockedCount} / {places.length} unlocked ({passportPct}%)
          </strong>
        </div>
        <div className="passport-track">
          <div className="passport-fill" style={{ width: `${Math.max(4, passportPct)}%` }} />
        </div>
      </div>

      <div className="app-card game-card">
        <div className="game-card-head">
          <div>
            <span className="pill-dark" style={{ background: 'var(--app-green)', marginBottom: '6px' }}>
              Daily Challenge · {todayKey}
            </span>
            <h2 className="game-title">Where in Kerala is this?</h2>
          </div>
          <div className="game-lives" aria-label={`${livesLeft} lives left`}>
            {[0, 1, 2].map((i) => (
              <svg
                key={i}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill={i < livesLeft ? '#124B3F' : '#E2E8F0'}
                aria-hidden="true"
              >
                <path d="m12 20-1.5-1.4C5.4 14 2 10.9 2 7.1A4.9 4.9 0 0 1 7 2a5.4 5.4 0 0 1 5 3.1A5.4 5.4 0 0 1 17 2a4.9 4.9 0 0 1 5 5.1c0 3.8-3.4 6.9-8.5 11.5L12 20Z" />
              </svg>
            ))}
          </div>
        </div>

        <div className="game-photo-box">
          <img
            src={dailyRound.target.image}
            alt="Mystery Kerala destination"
            style={{
              filter: dailyFinished
                ? 'none'
                : dailyGuesses.length === 0
                ? 'blur(5px) scale(1.06)'
                : dailyGuesses.length === 1
                ? 'blur(2px) scale(1.03)'
                : 'none',
              transition: 'filter 0.35s ease, transform 0.35s ease',
            }}
          />
          <div className="game-attempts-badge">
            {dailyFinished
              ? dailyWon
                ? 'Solved!'
                : 'Come back tomorrow'
              : elapsedSec <= 15
              ? `Speed Bonus: ${15 - elapsedSec}s`
              : `Attempt ${dailyGuesses.length + 1}/3`}
          </div>
        </div>

        <div className="game-clues-box">
          <p className="game-clue-text">{maskPlaceName(dailyRound.target.description, dailyRound.target.name)}</p>
          <div className="game-hint-pills" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {dailyGuesses.length >= 1 || dailyFinished ? (
                <span className="pill-light">District: {dailyRound.target.district}</span>
              ) : (
                <span className="pill-light">District hint after 1st guess</span>
              )}
              {(dailyGuesses.length >= 2 || dailyFinished) && (
                <span className="pill-light">Category: {dailyRound.target.category}</span>
              )}
            </div>
            {!dailyFinished && !lifelineUsed && (
              <button type="button" className="btn-pill-light" onClick={useFiftyFifty}>
                50/50 Hint
              </button>
            )}
          </div>
        </div>

        <div className="game-options-grid">
          {dailyRound.options.map((opt) => {
            const isPicked = dailyGuesses.includes(opt.id);
            const isEliminated = eliminatedIds.includes(opt.id);
            const isCorrect = opt.id === dailyRound.target.id;
            let stateClass = '';
            if (isPicked && isCorrect) stateClass = ' correct';
            else if (isPicked && !isCorrect) stateClass = ' wrong';
            else if (dailyFinished && isCorrect) stateClass = ' correct';

            return (
              <button
                key={opt.id}
                type="button"
                className={`game-option-btn${stateClass}`}
                style={isEliminated ? { opacity: 0.35, textDecoration: 'line-through' } : undefined}
                disabled={dailyFinished || isPicked || isEliminated}
                onClick={() => handleDailyGuess(opt.id)}
              >
                <strong>{opt.name}</strong>
                <span>{opt.district}</span>
              </button>
            );
          })}
        </div>

        {dailyFinished && (
          <div className="game-result-banner">
            <strong>
              {dailyWon
                ? `Spot on! It's ${dailyRound.target.name}, ${dailyRound.target.district}.`
                : `Today's place was ${dailyRound.target.name}, ${dailyRound.target.district}.`}
            </strong>
            <p style={{ margin: '4px 0 0', fontSize: '12px' }}>
              Next daily challenge unlocks in <strong>{countdown}</strong>
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
              <button
                type="button"
                className="btn-pill-dark"
                style={{ background: 'var(--app-green)' }}
                onClick={() => onOpenPlace(dailyRound.target.id)}
              >
                Explore {dailyRound.target.name}
              </button>
              <button type="button" className="btn-pill-light" onClick={handleShareScore}>
                Share score
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
