const { pool } = require('../src/config/database');
const { hashPassword } = require('../src/services/passwordService');

const run = async () => {
  const name = process.env.ADMIN_NAME || 'Admin';
  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin123!';

  const passwordHash = await hashPassword(password);

  const [existing] = await pool.query('SELECT id FROM admins WHERE email = ?', [email]);
  if (existing.length > 0) {
    await pool.query('UPDATE admins SET name = ?, password_hash = ? WHERE email = ?', [name, passwordHash, email]);
    console.log(`Admin updated: ${email}`);
  } else {
    await pool.query('INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)', [name, email, passwordHash]);
    console.log(`Admin created: ${email}`);
  }
  console.log(`Password: ${password}`);
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
