import express, { Request, Response } from 'express';

const app = express();

app.use(express.json());

app.get('/hello', (req: Request, res: Response) => {
  const name = req.query.name;

  if (!name || typeof name !== 'string' || name.trim() === '') {
    res.status(400).json({ error: 'Send a name in the query string.' });
    return;
  }

  const normalizeName = name.trim();

  res.status(200).json({ message: `Hello, ${normalizeName}` });
});

export default app;
