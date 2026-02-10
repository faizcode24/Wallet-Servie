const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: "mysql",
  user: "wallet",
  password: "wallet",
  database: "wallet_db",
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;