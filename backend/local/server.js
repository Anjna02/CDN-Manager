// backend/local/server.js
require("dotenv").config({ path: "../.env" });

const express = require("express");
const bodyParser = require("body-parser");

const login = require("../core/auth/login");
const upload = require("../core/documents/upload");
const download = require("../core/documents/download");

const app = express();

app.use(bodyParser.json()); // ✅ for login
app.use(bodyParser.raw({ type: "*/*", limit: "50mb" })); // ✅ for file upload


function runAzureFunction(fn) {
  return async (req, res) => {
    const context = {
      log: Object.assign((...args) => console.log(...args), {
        info: console.log,
        error: console.error,
        warn: console.warn,
      }),
      res: {},
    };

    try {
      await fn(context, req);
      res.status(context.res.status || 200).send(context.res.body);
    } catch (err) {
      console.error(err);
      res.status(500).send({ error: err.message });
    }
  };
}

app.post("/auth/login", runAzureFunction(login));
app.post("/documents/upload", runAzureFunction(upload));
app.get("/documents/download", runAzureFunction(download));

app.listen(3000, () => {
  console.log("Local backend running at http://localhost:3000");
});
