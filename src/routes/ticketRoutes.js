const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/ticketController');

router.get('/', ctrl.getAllTickets);
router.get('/code/:code', ctrl.getTicketByCode);
router.get('/:id', ctrl.getTicketById);
router.put('/:id/use', ctrl.useTicket);

module.exports = router;
