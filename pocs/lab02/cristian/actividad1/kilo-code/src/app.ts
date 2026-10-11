import express, { Request, Response } from 'express';

const app = express();

app.get('/hello', (req: Request, res: Response) => {
  const name = req.query.name as string | undefined;

  if (!name) {
    return res.status(400).json({ error: 'Missing required query parameter: name' });
  }

  return res.status(200).json({ message: `Hello, ${name}` });
});

export default app;
