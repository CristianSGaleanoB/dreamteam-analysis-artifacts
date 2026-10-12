import express, { Request, Response } from "express";

const app = express();
const PORT = 3000;

app.get("/hello", (req: Request, res: Response) => {
  const name = req.query.name;

  if (typeof name !== "string") {
    return res.status(400).json({ error: "error input" });
  }

  const trimmed = name.trim();

  if (trimmed.length === 0 || trimmed.length > 50) {
    return res.status(400).json({ error: "error input" });
  }

  return res.status(200).json({ message: `Hello, ${trimmed}` });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export default app;