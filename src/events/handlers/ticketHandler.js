const eventBus = require('../eventBus');

eventBus.on('ticket.generated', ({ ticketId, ticketCode, bookingCode, customerName, customerEmail }) => {
  console.log(`[EVENT] ticket.generated — Ticket: ${ticketCode}, Booking: ${bookingCode}`);

  console.log(`[NOTIFICATION] Sending e-ticket to ${customerEmail}`);
  console.log(`  Customer : ${customerName}`);
  console.log(`  Booking  : ${bookingCode}`);
  console.log(`  Ticket   : ${ticketCode}`);
  console.log(`  Status   : Active — Please show this code at the cinema entrance.`);
});

eventBus.on('ticket.used', ({ ticketId, ticketCode, usedAt }) => {
  console.log(`[EVENT] ticket.used — Ticket: ${ticketCode} scanned at ${usedAt}`);
  console.log(`[GATE] Access granted for ticket ${ticketCode}.`);
});
