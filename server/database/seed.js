require('dotenv').config();
const bcrypt = require('bcryptjs');
const { db, initializeDatabase } = require('./db');

const STAR_TINTS = ['cyan', 'violet', 'rose', 'gold', 'ice'];

function formatSqlDate(date) {
  return date.toISOString().replace('T', ' ').slice(0, 19);
}

function seedDatabase({ force = false } = {}) {
  initializeDatabase();

  const existingUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  const existingMoments = db.prepare('SELECT COUNT(*) AS count FROM moments').get().count;

  if (!force && (existingUsers > 0 || existingMoments > 0)) {
    return { seeded: false, message: 'Database already contains records.' };
  }

  if (force) {
    db.exec('DELETE FROM reactions; DELETE FROM moments; DELETE FROM users;');
  }

  const demoPasswordHash = bcrypt.hashSync('Starfall2026!', 10);

  const seedUsers = [
    {
      username: 'aria_nova',
      display_name: 'Aria Chen',
      email: 'aria@starfall.sky',
      avatar_color: '#38bdf8',
      bio: 'Chasing sunrise runs and quiet cups of matcha.',
    },
    {
      username: 'leo_orion',
      display_name: 'Leo Vance',
      email: 'leo@starfall.sky',
      avatar_color: '#8b5cf6',
      bio: 'Amateur stargazer, acoustic guitarist, eternal optimist.',
    },
    {
      username: 'maya_lyra',
      display_name: 'Maya Kapoor',
      email: 'maya@starfall.sky',
      avatar_color: '#f472b6',
      bio: 'Collecting everyday magic in small notebooks.',
    },
    {
      username: 'noah_vega',
      display_name: 'Noah Alvarez',
      email: 'noah@starfall.sky',
      avatar_color: '#fbbf24',
      bio: 'Building things that make people smile.',
    },
    {
      username: 'claire_celeste',
      display_name: 'Claire Moreau',
      email: 'claire@starfall.sky',
      avatar_color: '#60a5fa',
      bio: 'Finding joy in rainy mornings and warm bread.',
    },
  ];

  const insertUser = db.prepare(`
    INSERT INTO users (username, display_name, email, password, avatar_color, bio)
    VALUES (@username, @display_name, @email, @password, @avatar_color, @bio)
  `);

  const userIds = [];
  const insertUsersTx = db.transaction(() => {
    for (const u of seedUsers) {
      const info = insertUser.run({ ...u, password: demoPasswordHash });
      userIds.push(info.lastInsertRowid);
    }
  });
  insertUsersTx();

  const now = new Date();
  const hoursAgo = (h) => new Date(now.getTime() - h * 60 * 60 * 1000);
  const daysAgoAtHour = (d, hour, min = 15) => {
    const dt = new Date(now);
    dt.setUTCDate(dt.getUTCDate() - d);
    dt.setUTCHours(hour, min, 0, 0);
    return dt;
  };

  const seedMoments = [
    // Today's moments (for immediate Daily Sky Replay experience)
    {
      userIdx: 0,
      display_name: 'Aria Chen',
      content: 'I finally completed my first marathon! Crossing that finish line felt like floating among stars.',
      category: 'Achievement',
      location: 'Seattle, WA',
      mood: 'Proud',
      star_x: 24.5,
      star_y: 28.0,
      star_size: 1.45,
      star_tint: 'gold',
      created_at: formatSqlDate(hoursAgo(5)),
    },
    {
      userIdx: 1,
      display_name: 'Leo Vance',
      content: 'A stranger paid for my coffee this morning and left a sticky note saying "Have a radiant week!"',
      category: 'Kindness',
      location: 'Austin, TX',
      mood: 'Grateful',
      star_x: 68.2,
      star_y: 22.4,
      star_size: 1.25,
      star_tint: 'cyan',
      created_at: formatSqlDate(hoursAgo(4)),
    },
    {
      userIdx: 2,
      display_name: 'Maya Kapoor',
      content: 'My little sister got accepted into her dream design university and we danced in the kitchen for ten minutes.',
      category: 'Family',
      location: 'Bengaluru, IN',
      mood: 'Euphoric',
      star_x: 47.8,
      star_y: 41.2,
      star_size: 1.5,
      star_tint: 'rose',
      created_at: formatSqlDate(hoursAgo(3)),
    },
    {
      userIdx: 3,
      display_name: 'Noah Alvarez',
      content: 'Fixed a stubborn bug that haunted me for three days, and the whole team cheered on the call.',
      category: 'Personal Growth',
      location: 'Toronto, CA',
      mood: 'Inspired',
      star_x: 81.4,
      star_y: 53.6,
      star_size: 1.15,
      star_tint: 'violet',
      created_at: formatSqlDate(hoursAgo(2)),
    },
    {
      userIdx: 4,
      display_name: 'Claire Moreau',
      content: 'Sat on my balcony watching golden light hit the rooftops after a week of gray clouds.',
      category: 'Everyday Happiness',
      location: 'Lyon, FR',
      mood: 'Peaceful',
      star_x: 15.6,
      star_y: 63.4,
      star_size: 1.2,
      star_tint: 'ice',
      created_at: formatSqlDate(hoursAgo(1)),
    },
    {
      userIdx: 0,
      display_name: 'Aria Chen',
      content: 'Reconnected with my childhood best friend after six years and it felt like no time had passed.',
      category: 'Friendship',
      location: 'Portland, OR',
      mood: 'Loved',
      star_x: 57.3,
      star_y: 69.8,
      star_size: 1.35,
      star_tint: 'rose',
      created_at: formatSqlDate(hoursAgo(0.4)),
    },

    // Yesterday's moments
    {
      userIdx: 1,
      display_name: 'Leo Vance',
      content: 'Played guitar around a rooftop firepit while shooting stars actually streaked across the horizon.',
      category: 'Adventure',
      location: 'Joshua Tree, CA',
      mood: 'Peaceful',
      star_x: 34.2,
      star_y: 17.5,
      star_size: 1.4,
      star_tint: 'violet',
      created_at: formatSqlDate(daysAgoAtHour(1, 9, 20)),
    },
    {
      userIdx: 2,
      display_name: 'Maya Kapoor',
      content: 'Cooked my grandmother’s recipe from memory and my dad said it tasted exactly like home.',
      category: 'Family',
      location: 'Mumbai, IN',
      mood: 'Loved',
      star_x: 74.9,
      star_y: 35.1,
      star_size: 1.3,
      star_tint: 'gold',
      created_at: formatSqlDate(daysAgoAtHour(1, 14, 45)),
    },
    {
      userIdx: 3,
      display_name: 'Noah Alvarez',
      content: 'Volunteered at the neighborhood animal shelter and helped two shy puppies find a foster home.',
      category: 'Kindness',
      location: 'Chicago, IL',
      mood: 'Hopeful',
      star_x: 39.7,
      star_y: 78.2,
      star_size: 1.25,
      star_tint: 'cyan',
      created_at: formatSqlDate(daysAgoAtHour(1, 18, 10)),
    },
    {
      userIdx: 4,
      display_name: 'Claire Moreau',
      content: 'Read an entire novel in one afternoon with rain tapping softly against the window.',
      category: 'Everyday Happiness',
      location: 'Paris, FR',
      mood: 'Peaceful',
      star_x: 88.1,
      star_y: 19.6,
      star_size: 1.1,
      star_tint: 'ice',
      created_at: formatSqlDate(daysAgoAtHour(1, 20, 35)),
    },

    // Two days ago
    {
      userIdx: 0,
      display_name: 'Aria Chen',
      content: 'Gave my very first public lightning talk and my hands stopped shaking after the first sentence!',
      category: 'Personal Growth',
      location: 'San Francisco, CA',
      mood: 'Proud',
      star_x: 12.4,
      star_y: 38.9,
      star_size: 1.35,
      star_tint: 'cyan',
      created_at: formatSqlDate(daysAgoAtHour(2, 11, 15)),
    },
    {
      userIdx: 2,
      display_name: 'Maya Kapoor',
      content: 'Spotted a double rainbow right above our campus quad right after finishing finals.',
      category: 'Adventure',
      location: 'Boston, MA',
      mood: 'Euphoric',
      star_x: 61.5,
      star_y: 52.0,
      star_size: 1.45,
      star_tint: 'rose',
      created_at: formatSqlDate(daysAgoAtHour(2, 16, 40)),
    },
    {
      userIdx: 4,
      display_name: 'Claire Moreau',
      content: 'My neighbor surprised me with warm croissants because I watered her plants while she traveled.',
      category: 'Friendship',
      location: 'Nice, FR',
      mood: 'Grateful',
      star_x: 26.8,
      star_y: 54.7,
      star_size: 1.2,
      star_tint: 'gold',
      created_at: formatSqlDate(daysAgoAtHour(2, 19, 5)),
    },
    {
      userIdx: 3,
      display_name: 'Noah Alvarez',
      content: 'Saved enough from freelance work to gift my mom her first telescope for her birthday.',
      category: 'Achievement',
      location: 'Denver, CO',
      mood: 'Inspired',
      star_x: 78.6,
      star_y: 77.4,
      star_size: 1.5,
      star_tint: 'violet',
      created_at: formatSqlDate(daysAgoAtHour(2, 21, 50)),
    },
  ];

  const insertMoment = db.prepare(`
    INSERT INTO moments (user_id, display_name, content, category, location, mood, star_x, star_y, star_size, star_tint, created_at)
    VALUES (@user_id, @display_name, @content, @category, @location, @mood, @star_x, @star_y, @star_size, @star_tint, @created_at)
  `);

  const momentIds = [];
  const insertMomentsTx = db.transaction(() => {
    for (const m of seedMoments) {
      const info = insertMoment.run({
        user_id: userIds[m.userIdx],
        display_name: m.display_name,
        content: m.content,
        category: m.category,
        location: m.location,
        mood: m.mood,
        star_x: m.star_x,
        star_y: m.star_y,
        star_size: m.star_size,
        star_tint: m.star_tint || STAR_TINTS[0],
        created_at: m.created_at,
      });
      momentIds.push(info.lastInsertRowid);
    }
  });
  insertMomentsTx();

  const reactionTypes = ['love', 'inspiring', 'amazing', 'smile'];
  const insertReaction = db.prepare(`
    INSERT OR IGNORE INTO reactions (moment_id, user_id, reaction_type, created_at)
    VALUES (?, ?, ?, ?)
  `);

  const insertReactionsTx = db.transaction(() => {
    momentIds.forEach((momentId, idx) => {
      // Distribute authentic reactions across seed users
      for (let uIdx = 0; uIdx < userIds.length; uIdx++) {
        if ((idx + uIdx) % 2 === 0 || idx < 4) {
          const rType = reactionTypes[(idx + uIdx) % reactionTypes.length];
          insertReaction.run(momentId, userIds[uIdx], rType, seedMoments[idx].created_at);
        }
        if (idx % 3 === 0 && uIdx % 2 === 1) {
          const rType2 = reactionTypes[(idx + uIdx + 1) % reactionTypes.length];
          insertReaction.run(momentId, userIds[uIdx], rType2, seedMoments[idx].created_at);
        }
      }
    });
  });
  insertReactionsTx();

  return {
    seeded: true,
    users: userIds.length,
    moments: momentIds.length,
  };
}

if (require.main === module) {
  const force = process.argv.includes('--force');
  const result = seedDatabase({ force });
  console.log('STARFALL seed result:', result);
}

module.exports = { seedDatabase };
