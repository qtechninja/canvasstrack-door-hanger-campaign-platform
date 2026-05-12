function seedDatabase(db) {
  const count = db.prepare('SELECT COUNT(*) as count FROM campaigns').get();
  if (count.count > 0) return;

  // Wallet
  db.prepare(`INSERT INTO wallet (balance, autoReload, autoReloadThreshold, autoReloadAmount) VALUES (?, ?, ?, ?)`)
    .run(2847.50, 1, 100, 500);

  // Campaigns
  const insertCampaign = db.prepare(`
    INSERT INTO campaigns (name, polygon, pricePerFlyer, estimatedHomes, status, startDate, endDate, flyerUrl, instructions)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const campaigns = [
    {
      name: 'Hyde Park Spring Drive',
      polygon: JSON.stringify([[30.308, -97.742], [30.308, -97.732], [30.298, -97.732], [30.298, -97.742]]),
      pricePerFlyer: 1.75, estimatedHomes: 342, status: 'active',
      startDate: '2026-05-01', endDate: '2026-05-31',
      flyerUrl: 'https://picsum.photos/seed/flyer1/800/600',
      instructions: 'Place one hanger per door. Skip apartment complexes. Note any "No Soliciting" signs.',
    },
    {
      name: 'Mueller District Blitz',
      polygon: JSON.stringify([[30.300, -97.730], [30.300, -97.720], [30.290, -97.720], [30.290, -97.730]]),
      pricePerFlyer: 1.50, estimatedHomes: 287, status: 'active',
      startDate: '2026-05-05', endDate: '2026-05-25',
      flyerUrl: 'https://picsum.photos/seed/flyer2/800/600',
      instructions: 'Focus on single-family homes. Photograph each completed door.',
    },
    {
      name: 'North Loop Promotion',
      polygon: JSON.stringify([[30.320, -97.750], [30.320, -97.740], [30.310, -97.740], [30.310, -97.750]]),
      pricePerFlyer: 2.00, estimatedHomes: 198, status: 'active',
      startDate: '2026-05-10', endDate: '2026-06-10',
      flyerUrl: 'https://picsum.photos/seed/flyer3/800/600',
      instructions: 'Premium neighborhood — ensure hangers are placed neatly without bending.',
    },
    {
      name: 'South Congress Avenue',
      polygon: JSON.stringify([[30.250, -97.760], [30.250, -97.740], [30.240, -97.740], [30.240, -97.760]]),
      pricePerFlyer: 1.25, estimatedHomes: 524, status: 'completed',
      startDate: '2026-04-01', endDate: '2026-04-30',
      flyerUrl: 'https://picsum.photos/seed/flyer4/800/600',
      instructions: 'High density area. Work in pairs for safety.',
    },
    {
      name: 'East Austin Campaign',
      polygon: JSON.stringify([[30.270, -97.730], [30.270, -97.720], [30.260, -97.720], [30.260, -97.730]]),
      pricePerFlyer: 1.50, estimatedHomes: 412, status: 'completed',
      startDate: '2026-04-15', endDate: '2026-05-05',
      flyerUrl: 'https://picsum.photos/seed/flyer5/800/600',
      instructions: 'Include bilingual flyers for this zone.',
    },
    {
      name: 'Domain Area Push',
      polygon: JSON.stringify([[30.400, -97.720], [30.400, -97.710], [30.390, -97.710], [30.390, -97.720]]),
      pricePerFlyer: 1.75, estimatedHomes: 389, status: 'draft',
      startDate: '2026-06-01', endDate: '2026-06-30',
      flyerUrl: null,
      instructions: 'Tech corridor — weekday deliveries only.',
    },
    {
      name: 'Barton Hills Outreach',
      polygon: JSON.stringify([[30.260, -97.780], [30.260, -97.770], [30.250, -97.770], [30.250, -97.780]]),
      pricePerFlyer: 2.00, estimatedHomes: 267, status: 'paused',
      startDate: '2026-05-01', endDate: '2026-05-20',
      flyerUrl: 'https://picsum.photos/seed/flyer7/800/600',
      instructions: 'Hilly terrain — wear comfortable shoes.',
    },
    {
      name: 'Cedar Park North',
      polygon: JSON.stringify([[30.520, -97.830], [30.520, -97.810], [30.500, -97.810], [30.500, -97.830]]),
      pricePerFlyer: 1.50, estimatedHomes: 445, status: 'draft',
      startDate: '2026-06-15', endDate: '2026-07-15',
      flyerUrl: null,
      instructions: 'Suburban tract housing — very efficient route.',
    },
  ];

  for (const c of campaigns) {
    insertCampaign.run(c.name, c.polygon, c.pricePerFlyer, c.estimatedHomes, c.status, c.startDate, c.endDate, c.flyerUrl, c.instructions);
  }

  // Workers
  const insertWorker = db.prepare(`
    INSERT INTO workers (name, email, phone, stripeAccountId, pendingBalance, paidBalance, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const workers = [
    { name: 'Marcus Johnson', email: 'marcus.j@canvasstrack.com', phone: '512-555-0101', stripe: 'acct_1MxY9X2eZvKYlo2C', pending: 4.50, paid: 18.75, status: 'active' },
    { name: 'Sarah Chen', email: 'sarah.c@canvasstrack.com', phone: '512-555-0102', stripe: 'acct_1MxY9X2eZvKYlo2D', pending: 3.00, paid: 22.50, status: 'active' },
    { name: 'Deja Williams', email: 'deja.w@canvasstrack.com', phone: '512-555-0103', stripe: 'acct_1MxY9X2eZvKYlo2E', pending: 3.00, paid: 15.00, status: 'active' },
    { name: 'Ryan Torres', email: 'ryan.t@canvasstrack.com', phone: '512-555-0104', stripe: 'acct_1MxY9X2eZvKYlo2F', pending: 1.50, paid: 11.25, status: 'active' },
    { name: 'Brittany Davis', email: 'brittany.d@canvasstrack.com', phone: '512-555-0105', stripe: null, pending: 1.50, paid: 0, status: 'active' },
    { name: 'Kevin Park', email: 'kevin.p@canvasstrack.com', phone: '512-555-0106', stripe: null, pending: 1.50, paid: 0, status: 'active' },
    { name: 'Aisha Mohammed', email: 'aisha.m@canvasstrack.com', phone: '512-555-0107', stripe: 'acct_1MxY9X2eZvKYlo2G', pending: 0, paid: 9.00, status: 'inactive' },
    { name: 'Jake Martinez', email: 'jake.m@canvasstrack.com', phone: '512-555-0108', stripe: 'acct_1MxY9X2eZvKYlo2H', pending: 0, paid: 6.00, status: 'active' },
    { name: 'Lisa Thompson', email: 'lisa.t@canvasstrack.com', phone: '512-555-0109', stripe: null, pending: 1.50, paid: 0, status: 'active' },
    { name: 'Devon Harris', email: 'devon.h@canvasstrack.com', phone: '512-555-0110', stripe: 'acct_1MxY9X2eZvKYlo2I', pending: 0, paid: 7.50, status: 'active' },
  ];

  for (const w of workers) {
    insertWorker.run(w.name, w.email, w.phone, w.stripe, w.pending, w.paid, w.status);
  }

  // Assignments
  const insertAssignment = db.prepare(`
    INSERT INTO assignments (campaignId, workerId, status, acceptedAt, completedAt) VALUES (?, ?, ?, ?, ?)
  `);

  const assignments = [
    // Campaign 1 (Hyde Park, active)
    { campaignId: 1, workerId: 1, status: 'in_progress', acceptedAt: '2026-05-01T08:00:00', completedAt: null },
    { campaignId: 1, workerId: 3, status: 'in_progress', acceptedAt: '2026-05-02T09:00:00', completedAt: null },
    { campaignId: 1, workerId: 5, status: 'accepted', acceptedAt: '2026-05-03T10:00:00', completedAt: null },
    // Campaign 2 (Mueller, active)
    { campaignId: 2, workerId: 2, status: 'in_progress', acceptedAt: '2026-05-05T08:30:00', completedAt: null },
    { campaignId: 2, workerId: 4, status: 'in_progress', acceptedAt: '2026-05-06T09:00:00', completedAt: null },
    // Campaign 3 (North Loop, active)
    { campaignId: 3, workerId: 6, status: 'accepted', acceptedAt: '2026-05-10T08:00:00', completedAt: null },
    { campaignId: 3, workerId: 9, status: 'accepted', acceptedAt: '2026-05-11T08:00:00', completedAt: null },
    // Campaign 4 (South Congress, completed)
    { campaignId: 4, workerId: 1, status: 'completed', acceptedAt: '2026-04-01T08:00:00', completedAt: '2026-04-28T17:00:00' },
    { campaignId: 4, workerId: 7, status: 'completed', acceptedAt: '2026-04-01T08:00:00', completedAt: '2026-04-28T17:00:00' },
    { campaignId: 4, workerId: 8, status: 'completed', acceptedAt: '2026-04-02T08:00:00', completedAt: '2026-04-28T17:00:00' },
    // Campaign 5 (East Austin, completed)
    { campaignId: 5, workerId: 2, status: 'completed', acceptedAt: '2026-04-15T08:00:00', completedAt: '2026-05-03T17:00:00' },
    { campaignId: 5, workerId: 3, status: 'completed', acceptedAt: '2026-04-15T08:00:00', completedAt: '2026-05-03T17:00:00' },
    { campaignId: 5, workerId: 10, status: 'completed', acceptedAt: '2026-04-16T08:00:00', completedAt: '2026-05-03T17:00:00' },
    // Campaign 7 (Barton Hills, paused)
    { campaignId: 7, workerId: 4, status: 'pending', acceptedAt: null, completedAt: null },
  ];

  for (const a of assignments) {
    insertAssignment.run(a.campaignId, a.workerId, a.status, a.acceptedAt, a.completedAt);
  }

  // Submissions
  const insertSubmission = db.prepare(`
    INSERT INTO submissions (assignmentId, workerId, campaignId, photoUrl, lat, lng, address, status, payoutAmount, submittedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const submissions = [
    // Campaign 1, Worker 1 (assignment 1)
    { asgn: 1, worker: 1, campaign: 1, photo: 'https://picsum.photos/seed/door1/600/400', lat: 30.3042, lng: -97.7381, addr: '3404 Speedway, Austin TX', status: 'approved', payout: 1.75, at: '2026-05-01T10:30:00' },
    { asgn: 1, worker: 1, campaign: 1, photo: 'https://picsum.photos/seed/door2/600/400', lat: 30.3051, lng: -97.7374, addr: '3108 Duval St, Austin TX', status: 'approved', payout: 1.75, at: '2026-05-01T11:15:00' },
    { asgn: 1, worker: 1, campaign: 1, photo: 'https://picsum.photos/seed/door3/600/400', lat: 30.3038, lng: -97.7362, addr: '3512 Avenue F, Austin TX', status: 'pending', payout: 1.75, at: '2026-05-02T09:20:00' },
    // Campaign 1, Worker 3 (assignment 2)
    { asgn: 2, worker: 3, campaign: 1, photo: 'https://picsum.photos/seed/door4/600/400', lat: 30.3067, lng: -97.7345, addr: '3201 Guadalupe St, Austin TX', status: 'approved', payout: 1.75, at: '2026-05-02T10:00:00' },
    { asgn: 2, worker: 3, campaign: 1, photo: 'https://picsum.photos/seed/door5/600/400', lat: 30.3059, lng: -97.7338, addr: '3718 Grover Ave, Austin TX', status: 'pending', payout: 1.75, at: '2026-05-02T10:45:00' },
    // Campaign 1, Worker 5 (assignment 3)
    { asgn: 3, worker: 5, campaign: 1, photo: 'https://picsum.photos/seed/door6/600/400', lat: 30.3025, lng: -97.7352, addr: '2905 Harris Blvd, Austin TX', status: 'pending', payout: 1.75, at: '2026-05-03T09:00:00' },
    // Campaign 2, Worker 2 (assignment 4)
    { asgn: 4, worker: 2, campaign: 2, photo: 'https://picsum.photos/seed/door7/600/400', lat: 30.2958, lng: -97.7261, addr: '4600 Mueller Blvd, Austin TX', status: 'pending', payout: 1.50, at: '2026-05-05T09:30:00' },
    { asgn: 4, worker: 2, campaign: 2, photo: 'https://picsum.photos/seed/door8/600/400', lat: 30.2941, lng: -97.7247, addr: '1501 Airport Blvd, Austin TX', status: 'pending', payout: 1.50, at: '2026-05-05T10:15:00' },
    // Campaign 2, Worker 4 (assignment 5)
    { asgn: 5, worker: 4, campaign: 2, photo: 'https://picsum.photos/seed/door9/600/400', lat: 30.2972, lng: -97.7283, addr: '1200 Berkman Dr, Austin TX', status: 'approved', payout: 1.50, at: '2026-05-06T09:45:00' },
    { asgn: 5, worker: 4, campaign: 2, photo: 'https://picsum.photos/seed/door10/600/400', lat: 30.2985, lng: -97.7271, addr: '4501 E 51st St, Austin TX', status: 'approved', payout: 1.50, at: '2026-05-06T10:30:00' },
    { asgn: 5, worker: 4, campaign: 2, photo: 'https://picsum.photos/seed/door11/600/400', lat: 30.2964, lng: -97.7255, addr: '4307 Wilshire Blvd, Austin TX', status: 'rejected', payout: 0, at: '2026-05-06T11:00:00' },
    // Campaign 3, Worker 6 (assignment 6)
    { asgn: 6, worker: 6, campaign: 3, photo: 'https://picsum.photos/seed/door12/600/400', lat: 30.3142, lng: -97.7463, addr: '6104 N Loop 1 Blvd, Austin TX', status: 'pending', payout: 2.00, at: '2026-05-10T09:00:00' },
    // Campaign 4 completed submissions (assignments 8, 9, 10)
    { asgn: 8, worker: 1, campaign: 4, photo: 'https://picsum.photos/seed/door13/600/400', lat: 30.2478, lng: -97.7512, addr: '2100 S Congress Ave, Austin TX', status: 'approved', payout: 1.25, at: '2026-04-02T09:00:00' },
    { asgn: 8, worker: 1, campaign: 4, photo: 'https://picsum.photos/seed/door14/600/400', lat: 30.2453, lng: -97.7489, addr: '2350 S Congress Ave, Austin TX', status: 'approved', payout: 1.25, at: '2026-04-02T10:00:00' },
    { asgn: 9, worker: 7, campaign: 4, photo: 'https://picsum.photos/seed/door15/600/400', lat: 30.2467, lng: -97.7501, addr: '1801 W Oltorf St, Austin TX', status: 'approved', payout: 1.25, at: '2026-04-03T09:30:00' },
    { asgn: 10, worker: 8, campaign: 4, photo: 'https://picsum.photos/seed/door16/600/400', lat: 30.2432, lng: -97.7533, addr: '901 W Stassney Ln, Austin TX', status: 'approved', payout: 1.25, at: '2026-04-04T10:00:00' },
    { asgn: 10, worker: 8, campaign: 4, photo: 'https://picsum.photos/seed/door17/600/400', lat: 30.2441, lng: -97.7520, addr: '1104 W Stassney Ln, Austin TX', status: 'approved', payout: 1.25, at: '2026-04-04T11:00:00' },
    // Campaign 5 completed submissions (assignments 11, 12, 13)
    { asgn: 11, worker: 2, campaign: 5, photo: 'https://picsum.photos/seed/door18/600/400', lat: 30.2654, lng: -97.7248, addr: '2301 E César Chávez St, Austin TX', status: 'approved', payout: 1.50, at: '2026-04-16T09:00:00' },
    { asgn: 12, worker: 3, campaign: 5, photo: 'https://picsum.photos/seed/door19/600/400', lat: 30.2638, lng: -97.7262, addr: '1701 E 7th St, Austin TX', status: 'approved', payout: 1.50, at: '2026-04-16T09:30:00' },
    { asgn: 13, worker: 10, campaign: 5, photo: 'https://picsum.photos/seed/door20/600/400', lat: 30.2621, lng: -97.7231, addr: '2800 E 12th St, Austin TX', status: 'approved', payout: 1.50, at: '2026-04-17T10:00:00' },
  ];

  for (const s of submissions) {
    insertSubmission.run(s.asgn, s.worker, s.campaign, s.photo, s.lat, s.lng, s.addr, s.status, s.payout, s.at);
  }

  // Transactions
  const insertTx = db.prepare(`
    INSERT INTO transactions (type, amount, workerId, campaignId, stripePaymentId, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const transactions = [
    // Wallet deposits
    { type: 'deposit', amount: 2000, worker: null, campaign: null, stripe: 'pi_3Nxa2H2eZvKYlo2C0001', status: 'completed', at: '2026-04-01T08:00:00' },
    { type: 'deposit', amount: 1500, worker: null, campaign: null, stripe: 'pi_3Nxa2H2eZvKYlo2C0002', status: 'completed', at: '2026-05-01T08:00:00' },
    // Payouts to workers
    { type: 'payout', amount: 18.75, worker: 1, campaign: 4, stripe: 'po_3Nxa2H2eZvKYlo2C0003', status: 'completed', at: '2026-05-01T12:00:00' },
    { type: 'payout', amount: 22.50, worker: 2, campaign: 5, stripe: 'po_3Nxa2H2eZvKYlo2C0004', status: 'completed', at: '2026-05-05T12:00:00' },
    { type: 'payout', amount: 15.00, worker: 3, campaign: 5, stripe: 'po_3Nxa2H2eZvKYlo2C0005', status: 'completed', at: '2026-05-05T12:05:00' },
    { type: 'payout', amount: 11.25, worker: 4, campaign: 4, stripe: 'po_3Nxa2H2eZvKYlo2C0006', status: 'completed', at: '2026-05-01T12:10:00' },
    { type: 'payout', amount: 9.00, worker: 7, campaign: 4, stripe: 'po_3Nxa2H2eZvKYlo2C0007', status: 'completed', at: '2026-05-01T12:15:00' },
    { type: 'payout', amount: 6.00, worker: 8, campaign: 4, stripe: 'po_3Nxa2H2eZvKYlo2C0008', status: 'completed', at: '2026-05-01T12:20:00' },
    { type: 'payout', amount: 7.50, worker: 10, campaign: 5, stripe: 'po_3Nxa2H2eZvKYlo2C0009', status: 'completed', at: '2026-05-05T12:25:00' },
    // Pending payouts for current active submissions
    { type: 'payout', amount: 3.50, worker: 1, campaign: 1, stripe: null, status: 'pending', at: '2026-05-02T14:00:00' },
    { type: 'payout', amount: 3.00, worker: 2, campaign: 2, stripe: null, status: 'pending', at: '2026-05-05T15:00:00' },
    { type: 'payout', amount: 3.00, worker: 3, campaign: 1, stripe: null, status: 'pending', at: '2026-05-02T16:00:00' },
    { type: 'payout', amount: 1.50, worker: 4, campaign: 2, stripe: null, status: 'pending', at: '2026-05-06T14:30:00' },
    // Auto-reload deposit
    { type: 'deposit', amount: 500, worker: null, campaign: null, stripe: 'pi_3Nxa2H2eZvKYlo2C0010', status: 'completed', at: '2026-05-06T08:00:00' },
  ];

  for (const t of transactions) {
    insertTx.run(t.type, t.amount, t.worker, t.campaign, t.stripe, t.status, t.at);
  }

  // Worker locations (active workers in campaign zones)
  const insertLoc = db.prepare(`
    INSERT OR REPLACE INTO worker_locations (workerId, lat, lng, updatedAt) VALUES (?, ?, ?, ?)
  `);

  const locations = [
    { worker: 1, lat: 30.3048, lng: -97.7371, at: '2026-05-12T10:23:00' }, // Hyde Park
    { worker: 2, lat: 30.2951, lng: -97.7264, at: '2026-05-12T10:21:00' }, // Mueller
    { worker: 3, lat: 30.3062, lng: -97.7358, at: '2026-05-12T10:25:00' }, // Hyde Park
    { worker: 4, lat: 30.2978, lng: -97.7278, at: '2026-05-12T10:18:00' }, // Mueller
    { worker: 5, lat: 30.3031, lng: -97.7346, at: '2026-05-12T10:20:00' }, // Hyde Park
    { worker: 6, lat: 30.3148, lng: -97.7459, at: '2026-05-12T10:22:00' }, // North Loop
    { worker: 9, lat: 30.3135, lng: -97.7471, at: '2026-05-12T10:19:00' }, // North Loop
  ];

  for (const l of locations) {
    insertLoc.run(l.worker, l.lat, l.lng, l.at);
  }

  console.log('Database seeded with sample data');
}

module.exports = { seedDatabase };
