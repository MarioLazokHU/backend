const pg = require("pg");
const Pool = pg.Pool;

const pool = new Pool({
  user: "myuser",
  host: "localhost",
  database: "mydb",
  password: "mypassword",
  port: 5432,
});

async function runQuery() {
  try {
    const result = await pool.query(`CREATE TABLE pictures (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        path TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`
);
    console.log(result.rows);
  } catch (e) {
    console.log(e);
  }
}

runQuery();
