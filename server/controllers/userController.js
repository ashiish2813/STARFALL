const { db } = require('../database/db');
const { enrichMoments } = require('./momentController');

exports.getMyProfileData = (req, res, next) => {
  try {
    const userId = req.user.id;

    const myMomentRows = db
      .prepare(
        `SELECT m.*, u.username, u.avatar_color
         FROM moments m
         JOIN users u ON u.id = m.user_id
         WHERE m.user_id = ?
         ORDER BY m.created_at DESC`
      )
      .all(userId);

    const myMoments = enrichMoments(myMomentRows, userId);

    const totalReactionsReceived = db
      .prepare(
        `SELECT COUNT(*) AS count
         FROM reactions r
         JOIN moments m ON m.id = r.moment_id
         WHERE m.user_id = ?`
      )
      .get(userId).count;

    const totalReactionsGiven = db
      .prepare('SELECT COUNT(*) AS count FROM reactions WHERE user_id = ?')
      .get(userId).count;

    const recentReactionsGiven = db
      .prepare(
        `SELECT
          r.id,
          r.reaction_type,
          r.created_at AS reacted_at,
          m.id AS moment_id,
          m.content,
          m.display_name AS author_display_name,
          m.category
         FROM reactions r
         JOIN moments m ON m.id = r.moment_id
         WHERE r.user_id = ?
         ORDER BY r.created_at DESC
         LIMIT 20`
      )
      .all(userId);

    const totalSkyMoments = db.prepare('SELECT COUNT(*) AS count FROM moments').get().count;
    const contributionPercent =
      totalSkyMoments > 0
        ? Number(((myMoments.length / totalSkyMoments) * 100).toFixed(1))
        : 0;

    return res.json({
      success: true,
      user: req.user,
      stats: {
        totalMoments: myMoments.length,
        totalReactionsReceived,
        totalReactionsGiven,
        contributionPercent,
        totalSkyMoments,
      },
      moments: myMoments,
      recentReactionsGiven,
    });
  } catch (err) {
    next(err);
  }
};
