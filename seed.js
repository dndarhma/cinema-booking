require('dotenv').config();
const sequelize = require('./src/config/database');
const { initModels, Movie, Cinema, Hall, Seat, Showtime } = require('./src/models');

async function seed() {
  try {
    await sequelize.authenticate();
    await initModels();
    console.log('Connected to database. Seeding data...\n');

    await sequelize.query('PRAGMA foreign_keys = OFF');
    await Showtime.destroy({ where: {}, truncate: true });
    await Seat.destroy({ where: {}, truncate: true });
    await Hall.destroy({ where: {}, truncate: true });
    await Cinema.destroy({ where: {}, truncate: true });
    await Movie.destroy({ where: {}, truncate: true });
    await sequelize.query('PRAGMA foreign_keys = ON');
    console.log('Existing seed data cleared.');

    const movies = await Movie.bulkCreate([
      {
        title: 'Avengers: Secret Wars',
        description: 'The Avengers must unite against a threat from across the multiverse.',
        genre: 'Action, Sci-Fi',
        duration: 150,
        rating: 'PG-13',
        poster_url: 'https://example.com/posters/avengers-secret-wars.jpg',
        release_date: '2026-04-01',
        is_active: true,
      },
      {
        title: 'Pengabdi Setan 3',
        description: 'Kisah horor berlanjut dalam teror yang lebih mengerikan dari sebelumnya.',
        genre: 'Horror',
        duration: 105,
        rating: 'D17',
        poster_url: 'https://example.com/posters/pengabdi-setan-3.jpg',
        release_date: '2026-03-15',
        is_active: true,
      },
      {
        title: 'KKN di Desa Penari: The Final Chapter',
        description: 'Kisah terakhir dari mahasiswa yang terjebak di desa penari mistis.',
        genre: 'Horror, Mystery',
        duration: 115,
        rating: 'D17',
        poster_url: 'https://example.com/posters/kkn-final.jpg',
        release_date: '2026-02-20',
        is_active: true,
      },
    ]);
    console.log(`✓ Created ${movies.length} movies`);

    const cinemas = await Cinema.bulkCreate([
      {
        name: 'CGV Grand Indonesia',
        address: 'Mall Grand Indonesia, Jl. MH Thamrin No.1, Jakarta Pusat',
        city: 'Jakarta',
        phone: '021-23580022',
        is_active: true,
      },
      {
        name: 'XXI Transmart Bandung',
        address: 'Transmart Bandung, Jl. Gatot Subroto No.289, Bandung',
        city: 'Bandung',
        phone: '022-87311234',
        is_active: true,
      },
    ]);
    console.log(`✓ Created ${cinemas.length} cinemas`);

    const halls = await Hall.bulkCreate([
      { cinema_id: cinemas[0].id, name: 'Studio 1', capacity: 120, type: 'imax', is_active: true },
      { cinema_id: cinemas[0].id, name: 'Studio 2', capacity: 80, type: 'premium', is_active: true },
      { cinema_id: cinemas[1].id, name: 'Studio A', capacity: 100, type: 'regular', is_active: true },
    ]);
    console.log(`✓ Created ${halls.length} halls`);

    const seatData = [];
    const seatConfig = [
      { hall: halls[0], rows: ['A', 'B', 'C', 'D', 'E', 'F'], seatsPerRow: 20, type: 'regular' },
      { hall: halls[1], rows: ['A', 'B', 'C', 'D'], seatsPerRow: 20, type: 'premium' },
      { hall: halls[2], rows: ['A', 'B', 'C', 'D', 'E'], seatsPerRow: 20, type: 'regular' },
    ];

    for (const config of seatConfig) {
      for (const row of config.rows) {
        for (let num = 1; num <= config.seatsPerRow; num++) {
          seatData.push({
            hall_id: config.hall.id,
            row,
            number: num,
            type: config.type,
            is_active: true,
          });
        }
      }
    }

    await Seat.bulkCreate(seatData);
    console.log(`✓ Created ${seatData.length} seats`);

    const today = new Date().toISOString().split('T')[0];
    const showtimes = await Showtime.bulkCreate([
      {
        movie_id: movies[0].id,
        hall_id: halls[0].id,
        show_date: today,
        start_time: '10:00',
        end_time: '12:30',
        price: 85000,
        status: 'scheduled',
      },
      {
        movie_id: movies[0].id,
        hall_id: halls[0].id,
        show_date: today,
        start_time: '14:00',
        end_time: '16:30',
        price: 85000,
        status: 'scheduled',
      },
      {
        movie_id: movies[0].id,
        hall_id: halls[1].id,
        show_date: today,
        start_time: '19:00',
        end_time: '21:30',
        price: 120000,
        status: 'scheduled',
      },
      {
        movie_id: movies[1].id,
        hall_id: halls[2].id,
        show_date: today,
        start_time: '13:00',
        end_time: '14:45',
        price: 50000,
        status: 'scheduled',
      },
      {
        movie_id: movies[2].id,
        hall_id: halls[2].id,
        show_date: today,
        start_time: '19:30',
        end_time: '21:25',
        price: 50000,
        status: 'scheduled',
      },
    ]);
    console.log(`✓ Created ${showtimes.length} showtimes`);

    console.log('\n✅ Seeding completed successfully!');
    console.log('\nSample IDs to use for testing:');
    console.log(`  Movie ID    : ${movies[0].id} (${movies[0].title})`);
    console.log(`  Cinema ID   : ${cinemas[0].id} (${cinemas[0].name})`);
    console.log(`  Hall ID     : ${halls[0].id} (${halls[0].name})`);
    console.log(`  Showtime ID : ${showtimes[0].id} (${showtimes[0].show_date} ${showtimes[0].start_time})`);
    console.log('\nNext: GET /api/showtimes/:id/seats to see available seats, then POST /api/bookings to book.');

    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
