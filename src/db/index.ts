import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export const initDb = async () => {
  if (db) return db;

  try {
    db = await SQLite.openDatabaseAsync('nourishai.db');

    // Preference profile
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS preference_profile (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        profile_json TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `);

    // Meal plans
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS meal_plans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        week_start_date TEXT NOT NULL,
        plan_json TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
    `);

    // Meal history / Rejected meals
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS meal_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        meal_id TEXT NOT NULL,
        meal_name TEXT NOT NULL,
        cuisine TEXT,
        action TEXT NOT NULL, -- 'consumed', 'rejected', 'favorited'
        created_at INTEGER NOT NULL
      );
    `);

    // Shopping lists
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS shopping_lists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        week_start_date TEXT NOT NULL,
        list_json TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
    `);

    console.log('Database initialized');
    return db;
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
};

export const getDb = () => {
  if (!db) {
    throw new Error('Database not initialized. Call initDb first.');
  }
  return db;
};

// Profile operations
export const savePreferenceProfile = async (profileJson: string) => {
  const db = getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO preference_profile (id, profile_json, updated_at) VALUES (1, ?, ?)',
    [profileJson, Date.now()]
  );
};

export const getPreferenceProfile = async () => {
  const db = getDb();
  const result = await db.getFirstAsync<{profile_json: string}>('SELECT profile_json FROM preference_profile WHERE id = 1');
  return result ? JSON.parse(result.profile_json) : null;
};
