import express, { Request, Response } from 'express';

export const app = express();

app.use(express.json());

const MAX_NAME_LENGTH = 50;

function parseName(value: unknown): string | null {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();

  if (trimmed.length === 0 || trimmed.length > MAX_NAME_LENGTH) return null;

  return trimmed;
}

app.get('/hello', (req: Request, res: Response): void => {
  const name = parseName(req.query.name);

  if (name === null) {
    res.status(400).json({ error: 'error input' });
    return;
  }

  res.status(200).json({ message: `Hello, ${name}` });
});