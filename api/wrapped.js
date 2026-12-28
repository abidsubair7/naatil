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

function cleanSlug(val) {
  return String(val || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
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

function isAllowedOrigin(origin) {
  if (!origin) return true;
  return (
    /^https:\/\/(www\.)?naatilevide\.in$/i.test(origin) ||
    /^http:\/\/localhost(:\d+)?$/i.test(origin) ||
    /\.vercel\.app$/i.test(origin)
  );
}

function toPublicSnapshot(snapshot) {
  if (!snapshot) return null;
  return {
    year: snapshot.year,
    name: snapshot.name,
    usernameSlug: snapshot.usernameSlug,
    avatarId: snapshot.avatarId,
    isPublic: Boolean(snapshot.isPublic),
    stats: {
      totalVerifiedExplored: Number(snapshot.stats?.totalVerifiedExplored) || 0,
      totalViewed: Number(snapshot.stats?.totalViewed) || 0,
      totalSaved: Number(snapshot.stats?.totalSaved) || 0,
      districtsExploredCount: Number(snapshot.stats?.districtsExploredCount) || 0,
      topDistrict: snapshot.stats?.topDistrict || null,
      topDestination: snapshot.stats?.topDestination
        ? {
            name: cleanText(snapshot.stats.topDestination.name, 80),
            district: cleanText(snapshot.stats.topDestination.district, 40),
            category: cleanText(snapshot.stats.topDestination.category, 40),
            image: typeof snapshot.stats.topDestination.image === 'string' && snapshot.stats.topDestination.image.startsWith('https://')
              ? snapshot.stats.topDestination.image
              : null,
          }
        : null,
      totalXP: Number(snapshot.stats?.totalXP) || 0,
      favouriteCategory: snapshot.stats?.favouriteCategory || null,
      activeMonth: snapshot.stats?.activeMonth || null,
    },
    personality: snapshot.personality || null,
    achievementsEarned: Array.isArray(snapshot.achievementsEarned) ? snapshot.achievementsEarned : [],
    generatedAt: snapshot.generatedAt || null,
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const yearRaw = String(req.query.year || '2026');
  if (!/^(202[6-9]|203\d)$/.test(yearRaw)) {
    return res.status(400).json({ error: 'Invalid Wrapped year' });
  }
  const year = Number(yearRaw);
  const action = cleanText(req.query.action || 'snapshot', 32).toLowerCase();

  if (!kvUrl || !kvToken) {
    return res.status(200).json({ configured: false, year, action, snapshot: null });
  }

  try {
    if (req.method === 'GET') {
      if (action === 'public') {
        const username = cleanSlug(req.query.username || '');
        if (!username) return res.status(400).json({ error: 'Missing username' });

        const raw = await redisCmd(['HGET', `naatilevide:wrapped:public:${year}`, username]);
        if (!raw) return res.status(404).json({ error: 'Wrapped profile not found' });

        const parsed = JSON.parse(raw);
        if (!parsed.isPublic) {
          return res.status(403).json({ error: 'This Wrapped profile is private.' });
        }
        return res.status(200).json({ configured: true, snapshot: toPublicSnapshot(parsed) });
      }

      if (action === 'admin') {
        const allRaw = await redisCmd(['HGETALL', `naatilevide:wrapped:${year}`]);
        const count = Array.isArray(allRaw) ? Math.floor(allRaw.length / 2) : 0;
        return res.status(200).json({
          configured: true,
          year,
          totalGenerated: count,
        });
      }

      const playerId = String(req.query.playerId || '').trim();
      if (!/^p_[a-zA-Z0-9_-]{4,48}$/.test(playerId)) {
        return res.status(400).json({ error: 'Invalid playerId' });
      }

      const raw = await redisCmd(['HGET', `naatilevide:wrapped:${year}`, playerId]);
      if (!raw) return res.status(200).json({ configured: true, snapshot: null });

      const snapshot = JSON.parse(raw);
      if (action === 'statistics') return res.status(200).json({ configured: true, statistics: snapshot.stats });
      if (action === 'personality') return res.status(200).json({ configured: true, personality: snapshot.personality });
      if (action === 'highlights') {
        return res.status(200).json({
          configured: true,
          highlights: {
            topDistrict: snapshot.stats?.topDistrict || null,
            topDestination: snapshot.stats?.topDestination || null,
            favouriteCategory: snapshot.stats?.favouriteCategory || null,
            activeMonth: snapshot.stats?.activeMonth || null,
          },
        });
      }
      if (action === 'achievements') {
        return res.status(200).json({ configured: true, achievementsEarned: snapshot.achievementsEarned || [] });
      }
      if (action === 'poster') {
        return res.status(200).json({ configured: true, poster: toPublicSnapshot(snapshot) });
      }

      return res.status(200).json({ configured: true, snapshot });
    }

    if (req.method === 'POST' || req.method === 'PATCH') {
      if (!isAllowedOrigin(req.headers.origin || '')) {
        return res.status(403).json({ error: 'Forbidden origin' });
      }

      const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
      if (rawBody.length > 8192) {
        return res.status(413).json({ error: 'Payload too large' });
      }

      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const playerId = String(body.playerId || '').trim();
      if (!/^p_[a-zA-Z0-9_-]{4,48}$/.test(playerId)) {
        return res.status(400).json({ error: 'Invalid playerId' });
      }

      if (req.method === 'PATCH' && action === 'privacy') {
        const isPublic = Boolean(body.isPublic);
        const existingRaw = await redisCmd(['HGET', `naatilevide:wrapped:${year}`, playerId]);
        if (!existingRaw) {
          return res.status(200).json({ configured: true, isPublic });
        }
        const snapshot = JSON.parse(existingRaw);
        snapshot.isPublic = isPublic;
        await redisCmd(['HSET', `naatilevide:wrapped:${year}`, playerId, JSON.stringify(snapshot)]);
        if (snapshot.usernameSlug) {
          if (isPublic) {
            await redisCmd([
              'HSET',
              `naatilevide:wrapped:public:${year}`,
              snapshot.usernameSlug,
              JSON.stringify(toPublicSnapshot(snapshot)),
            ]);
          } else {
            await redisCmd(['HDEL', `naatilevide:wrapped:public:${year}`, snapshot.usernameSlug]);
          }
        }
        return res.status(200).json({ configured: true, isPublic });
      }

      const name = cleanText(body.name || 'Traveller', 40) || 'Traveller';
      const usernameSlug = cleanSlug(body.usernameSlug || name) || 'traveller';
      const avatarId = ALLOWED_AVATARS.has(body.avatarId) ? body.avatarId : 'avatar-1';
      const isPublic = typeof body.isPublic === 'boolean' ? body.isPublic : true;

      const sanitized = toPublicSnapshot({
        year,
        name,
        usernameSlug,
        avatarId,
        isPublic,
        stats: body.stats || {},
        personality: body.personality || null,
        achievementsEarned: Array.isArray(body.achievementsEarned) ? body.achievementsEarned.slice(0, 12) : [],
        generatedAt: new Date().toISOString(),
      });

      await redisCmd(['HSET', `naatilevide:wrapped:${year}`, playerId, JSON.stringify(sanitized)]);

      if (isPublic) {
        await redisCmd(['HSET', `naatilevide:wrapped:public:${year}`, usernameSlug, JSON.stringify(sanitized)]);
      } else {
        await redisCmd(['HDEL', `naatilevide:wrapped:public:${year}`, usernameSlug]);
      }

      return res.status(200).json({
        configured: true,
        snapshot: sanitized,
        shareUrl: `/wrapped/${year}/${usernameSlug}/`,
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Wrapped API error:', err);
    return res.status(500).json({ error: 'Wrapped service unavailable' });
  }
}
