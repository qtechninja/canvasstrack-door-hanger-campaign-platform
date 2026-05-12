function createTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS wallet (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      balance REAL NOT NULL DEFAULT 0,
      autoReload INTEGER NOT NULL DEFAULT 0,
      autoReloadThreshold REAL NOT NULL DEFAULT 100,
      autoReloadAmount REAL NOT NULL DEFAULT 500,
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      polygon TEXT NOT NULL DEFAULT '[]',
      pricePerFlyer REAL NOT NULL DEFAULT 1.50,
      estimatedHomes INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'draft',
      startDate TEXT,
      endDate TEXT,
      flyerUrl TEXT,
      instructions TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS workers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      stripeAccountId TEXT,
      pendingBalance REAL NOT NULL DEFAULT 0,
      paidBalance REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      campaignId INTEGER NOT NULL,
      workerId INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      acceptedAt TEXT,
      completedAt TEXT,
      FOREIGN KEY (campaignId) REFERENCES campaigns(id),
      FOREIGN KEY (workerId) REFERENCES workers(id)
    );

    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      assignmentId INTEGER NOT NULL,
      workerId INTEGER NOT NULL,
      campaignId INTEGER NOT NULL,
      photoUrl TEXT NOT NULL,
      lat REAL,
      lng REAL,
      address TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      payoutAmount REAL,
      submittedAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (assignmentId) REFERENCES assignments(id),
      FOREIGN KEY (workerId) REFERENCES workers(id),
      FOREIGN KEY (campaignId) REFERENCES campaigns(id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      workerId INTEGER,
      campaignId INTEGER,
      stripePaymentId TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (workerId) REFERENCES workers(id),
      FOREIGN KEY (campaignId) REFERENCES campaigns(id)
    );

    CREATE TABLE IF NOT EXISTS worker_locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workerId INTEGER NOT NULL UNIQUE,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      updatedAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (workerId) REFERENCES workers(id)
    );
  `);
}

module.exports = { createTables };
