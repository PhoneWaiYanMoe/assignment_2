import { AppDataSource } from "../data-source";

const run = async (): Promise<void> => {
  await AppDataSource.initialize();
  await AppDataSource.runMigrations();

  const rows = await AppDataSource.query(`
    EXPLAIN QUERY PLAN
    SELECT id, concertId, status
    FROM reservations
    WHERE status = 'PENDING'
  `);

  console.log("EXPLAIN QUERY PLAN output:");
  for (const row of rows) {
    console.log(row);
  }

  await AppDataSource.destroy();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
