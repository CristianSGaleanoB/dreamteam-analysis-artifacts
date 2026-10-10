const express = require("express");
const app = express();

app.get("/hello", (req, res) => {
  const rawName = req.query.name;

  if (!rawName || rawName.trim() === "") {
    return res.status(400).json({ error: "Invalid name" });
  }

  const name = rawName.trim();
  return res.status(200).json({ message: `Hello, ${name}` });
});

module.exports = app;
