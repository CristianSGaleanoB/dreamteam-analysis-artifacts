import app from './app';

const PORT = process.env.PORT || 3000;

// The server starts here so tests can import the app without opening a port.
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
