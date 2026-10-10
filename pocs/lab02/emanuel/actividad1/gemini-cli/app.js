const express = require('express');

const app = express();

app.get('/hello', (req, res) => {
  const { name } = req.query;

  if (typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'Invalid name' });
  }

  return res.status(200).json({ message: `Hello, ${name}` });
});

module.exports = app;
