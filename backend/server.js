import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';
import { ensureDemoStudentExists } from './utils/seedStudentData.js';

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB();
    await ensureDemoStudentExists();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
