const { db } = require('../database/db');
const { getIO } = require('../socket/socket');

const ALLOWED_CATEGORIES = [
  'Achievement',
  'Friendship',
  'Family',
  'Kindness',
  'Adventure',
  'Everyday Happiness',
  'Personal Growth',
];

const ALLOWED_MOODS = [
  'Grateful',
  'Euphoric',
  'Peaceful',
  'Proud',
  'Hopeful',
  'Loved',
  'Inspired',
];

const STAR_TINTS = ['cyan', 'violet', 'rose', 'gold', 'ice'];

function buildSkyStats() {
  const totals = db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM moments) AS totalMoments,
        (SELECT COUNT(*) FROM reactions) AS totalReactions,
        (SELECT COUNT(*) FROM moments WHERE date(created_at) = date('now')) AS momentsToday`
    )
    .get();

  const io = getIO();
  return {
    totalMoments: totals.totalMoments,
    totalStarsShining: totals.totalMoments,
    totalReactions: totals.totalReactions,
    momentsToday: totals.momentsToday,
    onlineWatchers: io ? io.engine.clientsCount : 1,
  };
}

function enrichMoments(rows, currentUserId = null) {
  if (!rows || rows.length === 0) return [];

  const momentIds = rows.map((r) => r.id);
  const placeholders = momentIds.map(() => '?').join(',');

  const reactionCountsRows = db
    .prepare(
      `SELECT moment_id, reaction_type, COUNT(*) AS count
       FROM reactions
       WHERE moment_id IN (${placeholders})
       GROUP BY moment_id, reaction_type`
    )
    .all(...momentIds);

  const countsMap = new Map();
  for (const id of momentIds) {
    countsMap.set(id, {
      love: 0,
      inspiring: 0,
      amazing: 0,
      smile: 0,
      total: 0,
    });
  }

  for (const row of reactionCountsRows) {
    const entry = countsMap.get(row.moment_id);
    if (entry && row.reaction_type in entry) {
      entry[row.reaction_type] = row.count;
      entry.total += row.count;
    }
  }

  const userReactionsMap = new Map();
  if (currentUserId) {
    const userReactionRows = db
      .prepare(
        `SELECT moment_id, reaction_type
         FROM reactions
         WHERE user_id = ? AND moment_id IN (${placeholders})`
      )
      .all(currentUserId, ...momentIds);

    for (const row of userReactionRows) {
      if (!userReactionsMap.has(row.moment_id)) {
        userReactionsMap.set(row.moment_id, []);
      }
      userReactionsMap.get(row.moment_id).push(row.reaction_type);
    }
  }

  return rows.map((row) => ({
    ...row,
    reactions: countsMap.get(row.id) || {
      love: 0,
      inspiring: 0,
      amazing: 0,
      smile: 0,
      total: 0,
    },
    user_reactions: userReactionsMap.get(row.id) || [],
  }));
}

function generateBalancedStarPosition() {
  const existing = db.prepare('SELECT star_x, star_y FROM moments').all();

  let bestX = Number((8 + Math.random() * 84).toFixed(2));
  let bestY = Number((10 + Math.random() * 78).toFixed(2));
  let bestMinDist = -1;

  // Sample candidate coordinates and pick the one furthest from existing stars
  for (let i = 0; i < 36; i++) {
    const cx = 6 + Math.random() * 88;
    const cy = 9 + Math.random() * 80;

    if (existing.length === 0) {
      bestX = Number(cx.toFixed(2));
      bestY = Number(cy.toFixed(2));
      break;
    }

    let minDist = Infinity;
    for (const s of existing) {
      const dx = cx - s.star_x;
      const dy = cy - s.star_y;
      const dist = dx * dx + dy * dy;
      if (dist < minDist) minDist = dist;
    }

    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      bestX = Number(cx.toFixed(2));
      bestY = Number(cy.toFixed(2));
    }
  }

  const starSize = Number((0.95 + Math.random() * 0.6).toFixed(2));
  const starTint = STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)];

  return {
    star_x: bestX,
    star_y: bestY,
    star_size: starSize,
    star_tint: starTint,
  };
}

exports.buildSkyStats = buildSkyStats;
exports.enrichMoments = enrichMoments;
exports.ALLOWED_CATEGORIES = ALLOWED_CATEGORIES;
exports.ALLOWED_MOODS = ALLOWED_MOODS;

exports.getMoments = (req, res, next) => {
  try {
    const { filter = 'all', category = '', search = '', limit } = req.query;
    const whereClauses = [];
    const params = [];

    if (filter === 'today') {
      whereClauses.push("date(m.created_at) = date('now')");
    }

    if (category && category !== 'All') {
      whereClauses.push('m.category = ?');
      params.push(category);
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      whereClauses.push(
        '(m.content LIKE ? OR m.display_name LIKE ? OR m.location LIKE ? OR m.category LIKE ? OR m.mood LIKE ?)'
      );
      params.push(term, term, term, term, term);
    }

    const whereSQL = whereClauses.length ? `WHERE ${whereClauses.join(' AND ')}` : '';

    let orderSQL = 'ORDER BY m.created_at DESC';
    if (filter === 'most-loved') {
      orderSQL = 'ORDER BY love_count DESC, total_reactions DESC, m.created_at DESC';
    } else if (filter === 'popular') {
      orderSQL = 'ORDER BY total_reactions DESC, m.created_at DESC';
    } else if (filter === 'recent') {
      orderSQL = 'ORDER BY m.created_at DESC';
    }

    let limitSQL = '';
    if (limit && Number.isInteger(Number(limit)) && Number(limit) > 0) {
      limitSQL = 'LIMIT ?';
      params.push(Math.min(Number(limit), 200));
    }

    const sql = `
      SELECT
        m.*,
        u.username,
        u.avatar_color,
        COALESCE(SUM(CASE WHEN r.reaction_type = 'love' THEN 1 ELSE 0 END), 0) AS love_count,
        COUNT(r.id) AS total_reactions
      FROM moments m
      JOIN users u ON u.id = m.user_id
      LEFT JOIN reactions r ON r.moment_id = m.id
      ${whereSQL}
      GROUP BY m.id
      ${orderSQL}
      ${limitSQL}
    `;

    const rows = db.prepare(sql).all(...params);
    const moments = enrichMoments(rows, req.user?.id || null);

    return res.json({
      success: true,
      moments,
      count: moments.length,
    });
  } catch (err) {
    next(err);
  }
};

exports.getStats = (_req, res, next) => {
  try {
    return res.json({
      success: true,
      stats: buildSkyStats(),
    });
  } catch (err) {
    next(err);
  }
};

exports.getFeatured = (req, res, next) => {
  try {
    const todayTop = db
      .prepare(
        `SELECT m.*, u.username, u.avatar_color, COUNT(r.id) AS total_reactions
         FROM moments m
         JOIN users u ON u.id = m.user_id
         LEFT JOIN reactions r ON r.moment_id = m.id
         WHERE date(m.created_at) = date('now')
         GROUP BY m.id
         ORDER BY total_reactions DESC, m.created_at DESC
         LIMIT 1`
      )
      .get();

    const fallbackTop =
      todayTop ||
      db
        .prepare(
          `SELECT m.*, u.username, u.avatar_color, COUNT(r.id) AS total_reactions
           FROM moments m
           JOIN users u ON u.id = m.user_id
           LEFT JOIN reactions r ON r.moment_id = m.id
           GROUP BY m.id
           ORDER BY total_reactions DESC, m.created_at DESC
           LIMIT 1`
        )
        .get();

    const mostLovedRows = db
      .prepare(
        `SELECT
          m.*,
          u.username,
          u.avatar_color,
          COALESCE(SUM(CASE WHEN r.reaction_type = 'love' THEN 1 ELSE 0 END), 0) AS love_count,
          COUNT(r.id) AS total_reactions
         FROM moments m
         JOIN users u ON u.id = m.user_id
         LEFT JOIN reactions r ON r.moment_id = m.id
         GROUP BY m.id
         ORDER BY love_count DESC, total_reactions DESC, m.created_at DESC
         LIMIT 3`
      )
      .all();

    const [momentOfTheDay] = fallbackTop
      ? enrichMoments([fallbackTop], req.user?.id || null)
      : [null];

    const mostLoved = enrichMoments(mostLovedRows, req.user?.id || null);

    return res.json({
      success: true,
      momentOfTheDay: momentOfTheDay || null,
      mostLoved,
    });
  } catch (err) {
    next(err);
  }
};

exports.getRandomMoment = (req, res, next) => {
  try {
    const excludeId = req.query.exclude ? Number(req.query.exclude) : null;
    let row = null;

    if (excludeId) {
      row = db
        .prepare(
          `SELECT m.*, u.username, u.avatar_color
           FROM moments m
           JOIN users u ON u.id = m.user_id
           WHERE m.id != ?
           ORDER BY RANDOM()
           LIMIT 1`
        )
        .get(excludeId);
    }

    if (!row) {
      row = db
        .prepare(
          `SELECT m.*, u.username, u.avatar_color
           FROM moments m
           JOIN users u ON u.id = m.user_id
           ORDER BY RANDOM()
           LIMIT 1`
        )
        .get();
    }

    if (!row) {
      return res.status(404).json({
        success: false,
        message: 'No stars in the sky yet. Be the first to share a moment!',
      });
    }

    const [moment] = enrichMoments([row], req.user?.id || null);
    return res.json({
      success: true,
      moment,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMomentById = (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const row = db
      .prepare(
        `SELECT m.*, u.username, u.avatar_color
         FROM moments m
         JOIN users u ON u.id = m.user_id
         WHERE m.id = ?`
      )
      .get(id);

    if (!row) {
      return res.status(404).json({
        success: false,
        message: 'Star moment not found.',
      });
    }

    const [moment] = enrichMoments([row], req.user?.id || null);
    return res.json({
      success: true,
      moment,
    });
  } catch (err) {
    next(err);
  }
};

exports.getDailyReplay = (req, res, next) => {
  try {
    const requestedDate = req.query.date ? String(req.query.date).trim() : '';
    const todayDate = db.prepare("SELECT date('now') AS today").get().today;
    const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : todayDate;

    const rows = db
      .prepare(
        `SELECT
          m.*,
          u.username,
          u.avatar_color,
          COALESCE(SUM(CASE WHEN r.reaction_type = 'love' THEN 1 ELSE 0 END), 0) AS love_count,
          COUNT(r.id) AS total_reactions
         FROM moments m
         JOIN users u ON u.id = m.user_id
         LEFT JOIN reactions r ON r.moment_id = m.id
         WHERE date(m.created_at) = ?
         GROUP BY m.id
         ORDER BY m.created_at ASC`
      )
      .all(targetDate);

    const moments = enrichMoments(rows, req.user?.id || null);

    let totalReactionsToday = 0;
    let mostLovedMoment = null;
    const categoryCounts = {};

    for (const m of moments) {
      totalReactionsToday += m.reactions.total;
      const cat = m.category || 'Everyday Happiness';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;

      if (
        !mostLovedMoment ||
        m.reactions.total > mostLovedMoment.reactions.total ||
        (m.reactions.total === mostLovedMoment.reactions.total &&
          m.reactions.love > mostLovedMoment.reactions.love)
      ) {
        mostLovedMoment = m;
      }
    }

    let mostActiveCategory = null;
    let maxCatCount = 0;
    for (const [cat, count] of Object.entries(categoryCounts)) {
      if (count > maxCatCount) {
        maxCatCount = count;
        mostActiveCategory = { name: cat, count };
      }
    }

    const availableDates = db
      .prepare(
        `SELECT date(created_at) AS date, COUNT(*) AS count
         FROM moments
         GROUP BY date(created_at)
         ORDER BY date DESC
         LIMIT 30`
      )
      .all();

    return res.json({
      success: true,
      date: targetDate,
      todayDate,
      moments,
      summary: {
        totalMoments: moments.length,
        totalReactions: totalReactionsToday,
        mostLovedMoment,
        mostActiveCategory,
      },
      availableDates,
    });
  } catch (err) {
    next(err);
  }
};

exports.createMoment = (req, res, next) => {
  try {
    const rawDisplayName = String(
      req.body.display_name || req.body.displayName || req.user.display_name || ''
    ).trim();
    const content = String(req.body.content || '').trim();
    const categoryInput = String(req.body.category || 'Everyday Happiness').trim();
    const location = String(req.body.location || '').trim().slice(0, 60);
    const moodInput = String(req.body.mood || '').trim();

    if (!rawDisplayName || rawDisplayName.length < 2 || rawDisplayName.length > 40) {
      return res.status(400).json({
        success: false,
        message: 'Display name must be between 2 and 40 characters.',
      });
    }

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Please write a happy moment before posting your star.',
      });
    }

    if (content.length > 200) {
      return res.status(400).json({
        success: false,
        message: 'Your moment must be 200 characters or fewer.',
      });
    }

    const category = ALLOWED_CATEGORIES.includes(categoryInput)
      ? categoryInput
      : 'Everyday Happiness';

    const mood = ALLOWED_MOODS.includes(moodInput) ? moodInput : moodInput.slice(0, 30);

    const { star_x, star_y, star_size, star_tint } = generateBalancedStarPosition();

    const insertResult = db
      .prepare(
        `INSERT INTO moments (user_id, display_name, content, category, location, mood, star_x, star_y, star_size, star_tint)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user.id,
        rawDisplayName,
        content,
        category,
        location,
        mood,
        star_x,
        star_y,
        star_size,
        star_tint
      );

    const createdRow = db
      .prepare(
        `SELECT m.*, u.username, u.avatar_color
         FROM moments m
         JOIN users u ON u.id = m.user_id
         WHERE m.id = ?`
      )
      .get(insertResult.lastInsertRowid);

    const [createdMoment] = enrichMoments([createdRow], req.user.id);
    const stats = buildSkyStats();

    const io = getIO();
    if (io) {
      // Broadcast without user-specific user_reactions for public sky stream
      const publicMoment = { ...createdMoment, user_reactions: [] };
      io.emit('moment:created', { moment: publicMoment });
      io.emit('stats:updated', { stats });
    }

    return res.status(201).json({
      success: true,
      message: 'Your shooting star just lit up the sky!',
      moment: createdMoment,
      stats,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteMoment = (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT id, user_id FROM moments WHERE id = ?').get(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Moment not found.',
      });
    }

    if (existing.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only remove your own stars.',
      });
    }

    db.prepare('DELETE FROM moments WHERE id = ?').run(id);
    const stats = buildSkyStats();

    const io = getIO();
    if (io) {
      io.emit('moment:deleted', { momentId: id });
      io.emit('stats:updated', { stats });
    }

    return res.json({
      success: true,
      message: 'Your star has been removed.',
      momentId: id,
      stats,
    });
  } catch (err) {
    next(err);
  }
};
