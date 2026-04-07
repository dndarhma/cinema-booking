require('dotenv').config();
const app = require('./src/app');
const sequelize = require('./src/config/database');
const { initModels } = require('./src/models');

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    await initModels();
    console.log('All models synchronized with the database.');

    app.listen(PORT, () => {
      console.log(`Cinema Booking API is running on http://localhost:${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
