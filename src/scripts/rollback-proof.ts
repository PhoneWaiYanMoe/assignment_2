import { AppDataSource } from "../data-source";
import { Concert } from "../entities/Concert";
import { Reservation, ReservationStatus } from "../entities/Reservation";

const run = async (): Promise<void> => {
  await AppDataSource.initialize();
  await AppDataSource.runMigrations();

  const concertRepo = AppDataSource.getRepository(Concert);
  let concert = await concertRepo.findOneBy({ id: 1 });
  if (!concert) {
    concert = await concertRepo.save(concertRepo.create({ name: "Rollback Demo", availableStock: 3 }));
  }

  const before = concert.availableStock;

  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const txConcertRepo = queryRunner.manager.getRepository(Concert);
    const txReservationRepo = queryRunner.manager.getRepository(Reservation);

    const selected = await txConcertRepo.findOneByOrFail({ id: concert.id });
    selected.availableStock -= 1;
    await txConcertRepo.save(selected);

    await txReservationRepo.save(
      txReservationRepo.create({
        concertId: concert.id,
        userId: "rollback-user",
        status: ReservationStatus.PENDING,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      }),
    );

    throw new Error("Simulated failure after reservation insert.");
  } catch (error) {
    await queryRunner.rollbackTransaction();
    console.log("Transaction rolled back as expected.");
    console.log("Reason:", error instanceof Error ? error.message : error);
  } finally {
    await queryRunner.release();
  }

  const afterConcert = await concertRepo.findOneByOrFail({ id: concert.id });
  console.log(`Stock before transaction: ${before}`);
  console.log(`Stock after rollback: ${afterConcert.availableStock}`);
  console.log("Rollback proof:", before === afterConcert.availableStock ? "PASS" : "FAIL");

  await AppDataSource.destroy();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
