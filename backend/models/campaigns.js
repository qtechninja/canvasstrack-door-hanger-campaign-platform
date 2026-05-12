function getAll(db) {
  return db.prepare('SELECT * FROM campaigns ORDER BY createdAt DESC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id);
}

function create(db, { name, polygon, pricePerFlyer, estimatedHomes, status, startDate, endDate, flyerUrl, instructions }) {
  const stmt = db.prepare(`
    INSERT INTO campaigns (name, polygon, pricePerFlyer, estimatedHomes, status, startDate, endDate, flyerUrl, instructions)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    name,
    typeof polygon === 'string' ? polygon : JSON.stringify(polygon),
    pricePerFlyer,
    estimatedHomes || 0,
    status || 'draft',
    startDate || null,
    endDate || null,
    flyerUrl || null,
    instructions || null,
  );
  return getById(db, result.lastInsertRowid);
}

function updateStatus(db, id, status) {
  db.prepare('UPDATE campaigns SET status = ? WHERE id = ?').run(status, id);
  return getById(db, id);
}

function update(db, id, fields) {
  const allowed = ['name', 'polygon', 'pricePerFlyer', 'estimatedHomes', 'status', 'startDate', 'endDate', 'flyerUrl', 'instructions'];
  const updates = [];
  const values = [];
  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = ?`);
      values.push(key === 'polygon' && typeof fields[key] !== 'string' ? JSON.stringify(fields[key]) : fields[key]);
    }
  }
  if (!updates.length) return getById(db, id);
  values.push(id);
  db.prepare(`UPDATE campaigns SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  return getById(db, id);
}

function remove(db, id) {
  return db.prepare('DELETE FROM campaigns WHERE id = ?').run(id);
}

module.exports = { getAll, getById, create, update, updateStatus, remove };
