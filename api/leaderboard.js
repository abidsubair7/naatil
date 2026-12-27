const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const ALLOWED_AVATARS = new Set([
  'avatar-1',
  'avatar-2',
  'avatar-3',
  'avatar-4',
  'avatar-5',
  'avatar-6',
  'avatar-7',
  'avatar-8',
]);

function cleanText(val, maxLen) {
  return String(val || '')
    .replace(/[<>&"'`]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

async function redisCmd(command) {
  const res = await fetch(kvUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kvToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
  if (!res.ok) throw new Error('Redis request failed');
  const data = await res.json();
  return data.result;
}

function parseEntries(rawList) {
  if (!Array.isArray(rawList)) return [];
  const parsed = [];
  for (let i = 0; i < rawList.length; i += 2) {
    try {
      const obj = JSON.parse(rawList[i + 1]);
      if (obj && typeof obj.name === 'string' && obj.name.length > 0) parsed.push(obj);
    } catch {
      // ignore malformed entry
    }
  }
  return parsed;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (!kvUrl || !kvToken) {
    return res.status(200).json({ configured: false, today: [], allTime: [] });
  }

  try {
    if (req.method === 'GET') {
      const rawDate = String(req.query.date || new Date().toISOString().slice(0, 10));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
        return res.status(400).json({ error: 'Invalid date format' });
      }
      const [todayRaw, allTimeRaw] = await Promise.all([
        redisCmd(['HGETALL', `naatilevide:daily:${rawDate}`]),
        redisCmd(['HGETALL', 'naatilevide:alltime']),
      ]);

      const today = parseEntries(todayRaw)
        .sort((a, b) => (b.dailyPoints - a.dailyPoints) || (a.solveSeconds - b.solveSeconds))
        .slice(0, 50);

      const allTime = parseEntries(allTimeRaw)
        .sort((a, b) => (b.points - a.points) || (b.streak - a.streak))
        .slice(0, 50);

      return res.status(200).json({ configured: true, today, allTime });
    }

    if (req.method === 'POST') {
      const origin = req.headers.origin || '';
      if (
        origin &&
        !/^https:\/\/(www\.)?naatilevide\.in$/i.test(origin) &&
        !/^http:\/\/localhost(:\d+)?$/i.test(origin) &&
        !/\.vercel\.app$/i.test(origin)
      ) {
        return res.status(403).json({ error: 'Forbidden origin' });
      }

      const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
      if (rawBody.length > 4096) {
        return res.status(413).json({ error: 'Payload too large' });
      }

      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const playerId = String(body.playerId || '').trim();
      if (!/^p_[a-zA-Z0-9_-]{4,48}$/.test(playerId)) {
        return res.status(400).json({ error: 'Invalid playerId' });
      }

      const name = cleanText(body.name || 'Traveller', 40) || 'Traveller';
      const avatarId = ALLOWED_AVATARS.has(body.avatarId) ? body.avatarId : 'avatar-1';
      const district = cleanText(body.district || 'Kerala', 32) || 'Kerala';
      const date = String(body.date || new Date().toISOString().slice(0, 10));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({ error: 'Invalid date' });
      }

      const dailyPoints = Math.max(0, Math.min(130, Math.round(Number(body.dailyPoints) || 0)));
      const points = Math.max(0, Math.min(500000, Math.round(Number(body.points) || 0)));
      const streak = Math.max(0, Math.min(3650, Math.round(Number(body.streak) || 0)));
      const solveSeconds = Math.max(1, Math.min(3600, Math.round(Number(body.solveSeconds) || 30)));

      const dailyEntry = JSON.stringify({
        playerId,
        name,
        avatarId,
        district,
        dailyPoints,
        solveSeconds,
        updatedAt: Date.now(),
      });

      const allTimeEntry = JSON.stringify({
        playerId,
        name,
        avatarId,
        district,
        points,
        streak,
        updatedAt: Date.now(),
      });

      await Promise.all([
        redisCmd(['HSET', `naatilevide:daily:${date}`, playerId, dailyEntry]),
        redisCmd(['HSET', 'naatilevide:alltime', playerId, allTimeEntry]),
      ]);

      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch {
    return res.status(500).json({ error: 'Leaderboard service error' });
  }
}
