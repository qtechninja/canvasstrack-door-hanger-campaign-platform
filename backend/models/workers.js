function getAll(db) {
  return db.prepare('SELECT * FROM workers ORDER BY name ASC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM workers WHERE id = ?').get(id);
}

function create(db, { name, email, phone, stripeAccountId }) {
  const stmt = db.prepare(`
    INSERT INTO workers (name, email, phone, stripeAccountId, pendingBalance, paidBalance, status)
    VALUES (?, ?, ?, ?, 0, 0, 'active')
  `);
  const result = stmt.run(name, email, phone || null, stripeAccountId || null);
  return getById(db, result.lastInsertRowid);
}

function update(db, id, fields) {
  const allowed = ['name', 'email', 'phone', 'stripeAccountId', 'pendingBalance', 'paidBalance', 'status'];
  const updates = [];
  const values = [];
  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = ?`);
      values.push(fields[key]);
    }
  }
  if (!updates.length) return getById(db, id);
  values.push(id);
  db.prepare(`UPDATE workers SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  return getById(db, id);
}

function getLocation(db, workerId) {
  return db.prepare('SELECT * FROM worker_locations WHERE workerId = ?').get(workerId);
}

function setLocation(db, workerId, lat, lng) {
  db.prepare(`
    INSERT INTO worker_locations (workerId, lat, lng, updatedAt)
    VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(workerId) DO UPDATE SET lat = excluded.lat, lng = excluded.lng, updatedAt = excluded.updatedAt
  `).run(workerId, lat, lng);
  return getLocation(db, workerId);
}

function getAllLocations(db) {
  return db.prepare(`
    SELECT wl.*, w.name, w.status as workerStatus
    FROM worker_locations wl
    JOIN workers w ON w.id = wl.workerId
  `).all();
}

function remove(db, id) {
  return db.prepare('DELETE FROM workers WHERE id = ?').run(id);
}

module.exports = { getAll, getById, create, update, remove, getLocation, setLocation, getAllLocations };
