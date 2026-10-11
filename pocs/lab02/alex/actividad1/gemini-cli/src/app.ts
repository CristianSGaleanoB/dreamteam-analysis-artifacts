import express, { Application, Request, Response } from 'express';

export const app: Application = express();

app.use(express.json());

app.get('/hello', (req: Request, res: Response): void => {
  const { name } = req.query;

  if (typeof name !== 'string') {
    res.status(400).json({ error: 'error input' });
    return;
  }

  const trimmedName = name.trim();

  if (trimmedName.length === 0 || trimmedName.length > 50) {
    res.status(400).json({ error: 'error input' });
    return;
  }

  res.status(200).json({ message: `Hello, ${trimmedName}` });
});
