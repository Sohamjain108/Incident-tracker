import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

try {
  await mongoose.connect(process.env.MONGO_URI);
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
} catch (err) {
  console.error('Could not start. Check MONGO_URI in server/.env:', err.message);
  process.exit(1);
}
