const express = require('express');

const app = express();

app.get('/hello', (req, res) => {
  const name = req.query.name;

  if (typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'Invalid name' });
  }

  res.status(200).json({ message: `Hello, ${name.trim()}` });
});

const PORT = process.env.PORT || 3001;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;