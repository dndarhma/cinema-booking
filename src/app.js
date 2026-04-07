const express = require('express');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

require('./events/handlers/bookingHandler');
require('./events/handlers/ticketHandler');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({ status: 'UP', timestamp: new Date().toISOString() });
});

app.use('/api', routes);

app.use(notFound);

app.use(errorHandler);

module.exports = app;
