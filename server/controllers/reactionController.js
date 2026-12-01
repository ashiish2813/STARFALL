const { db } = require('../database/db');
const { getIO } = require('../socket/socket');
const { buildSkyStats } = require('./momentController');

const ALLOWED_REACTIONS = ['love', 'inspiring', 'amazing', 'smile'];

function getReactionSummary(momentId, userId = null) {
  const rows = db
    .prepare(
      `SELECT reaction_type, COUNT(*) AS count
       FROM reactions
       WHERE moment_id = ?
       GROUP BY reaction_type`
    )
    .all(momentId);

  const reactions = {
    love: 0,
    inspiring: 0,
    amazing: 0,
    smile: 0,
    total: 0,
  };

  for (const row of rows) {
    if (row.reaction_type in reactions) {
      reactions[row.reaction_type] = row.count;
      reactions.total += row.count;
    }
  }

  let user_reactions = [];
  if (userId) {
    user_reactions = db
      .prepare('SELECT reaction_type FROM reactions WHERE moment_id = ? AND user_id = ?')
      .all(momentId, userId)
      .map((r) => r.reaction_type);
  }

  return { reactions, user_reactions };
}

exports.addReaction = (req, res, next) => {
  try {
    const momentId = Number(req.params.momentId);
    const reactionType = String(req.body.reactionType || req.body.reaction_type || '').trim();

    if (!Number.isInteger(momentId) || momentId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid moment ID.',
      });
    }

    if (!ALLOWED_REACTIONS.includes(reactionType)) {
      return res.status(400).json({
        success: false,
        message: 'Reaction type must be one of: love, inspiring, amazing, smile.',
      });
    }

    const momentExists = db.prepare('SELECT id FROM moments WHERE id = ?').get(momentId);
    if (!momentExists) {
      return res.status(404).json({
        success: false,
        message: 'Star moment not found.',
      });
    }

    const existing = db
      .prepare(
        'SELECT id FROM reactions WHERE moment_id = ? AND user_id = ? AND reaction_type = ?'
      )
      .get(momentId, req.user.id, reactionType);

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You already shared this reaction on this star.',
      });
    }

    db.prepare(
      'INSERT INTO reactions (moment_id, user_id, reaction_type) VALUES (?, ?, ?)'
    ).run(momentId, req.user.id, reactionType);

    const { reactions, user_reactions } = getReactionSummary(momentId, req.user.id);
    const stats = buildSkyStats();

    const io = getIO();
    if (io) {
      io.emit('reaction:updated', { momentId, reactions });
      io.emit('stats:updated', { stats });
    }

    return res.status(201).json({
      success: true,
      message: 'Positivity sent!',
      momentId,
      reactions,
      user_reactions,
      stats,
    });
  } catch (err) {
    next(err);
  }
};

exports.removeReaction = (req, res, next) => {
  try {
    const momentId = Number(req.params.momentId);
    const reactionType = String(req.params.reactionType || '').trim();

    if (!Number.isInteger(momentId) || momentId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid moment ID.',
      });
    }

    if (!ALLOWED_REACTIONS.includes(reactionType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reaction type.',
      });
    }

    const result = db
      .prepare(
        'DELETE FROM reactions WHERE moment_id = ? AND user_id = ? AND reaction_type = ?'
      )
      .run(momentId, req.user.id, reactionType);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Reaction not found.',
      });
    }

    const { reactions, user_reactions } = getReactionSummary(momentId, req.user.id);
    const stats = buildSkyStats();

    const io = getIO();
    if (io) {
      io.emit('reaction:updated', { momentId, reactions });
      io.emit('stats:updated', { stats });
    }

    return res.json({
      success: true,
      message: 'Reaction removed.',
      momentId,
      reactions,
      user_reactions,
      stats,
    });
  } catch (err) {
    next(err);
  }
};
