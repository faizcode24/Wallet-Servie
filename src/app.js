const express = require("express");
const app = express();
app.use(express.json());
app.use("/wallets", require("./routes/wallet.routes"));
module.exports = app;