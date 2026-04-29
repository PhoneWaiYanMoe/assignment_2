import { QueryRunner } from "typeorm";
import { AppDataSource } from "../data-source";
import { Concert } from "../entities/Concert";
import { Reservation, ReservationStatus } from "../entities/Reservation";

const RESERVATION_TTL_MINUTES = 5;

const expirationDate = (): Date => {
  const value = new Date();
  value.setMinutes(value.getMinutes() + RESERVATION_TTL_MINUTES);
  return value;
};

export const reserveTicket = async (concertId: number, userId: string): Promise<Reservation> => {
  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const concertRepo = queryRunner.manager.getRepository(Concert);
    const reservationRepo = queryRunner.manager.getRepository(Reservation);

    const concert = await concertRepo.findOneBy({ id: concertId });
    if (!concert) {
      throw new Error("Concert not found.");
    }

    if (concert.availableStock <= 0) {
      throw new Error("No stock available.");
    }

    concert.availableStock -= 1;
    await concertRepo.save(concert);

    const reservation = reservationRepo.create({
      concertId,
      userId,
      status: ReservationStatus.PENDING,
      expiresAt: expirationDate(),
    });

    const savedReservation = await reservationRepo.save(reservation);
    await queryRunner.commitTransaction();
    return savedReservation;
  } catch (error) {
    await queryRunner.rollbackTransaction();
    throw error;
  } finally {
    await queryRunner.release();
  }
};

export const completePurchase = async (reservationId: number): Promise<Reservation> => {
  const reservationRepo = AppDataSource.getRepository(Reservation);
  const reservation = await reservationRepo.findOneBy({ id: reservationId });

  if (!reservation) {
    throw new Error("Reservation not found.");
  }

  if (reservation.status !== ReservationStatus.PENDING) {
    throw new Error("Reservation is not pending.");
  }

  if (reservation.expiresAt.getTime() < Date.now()) {
    throw new Error("Reservation already expired.");
  }

  reservation.status = ReservationStatus.COMPLETED;
  return reservationRepo.save(reservation);
};

export const cleanupExpiredReservations = async (): Promise<number> => {
  const queryRunner: QueryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const reservationRepo = queryRunner.manager.getRepository(Reservation);
    const concertRepo = queryRunner.manager.getRepository(Concert);
    const now = new Date();

    const expired = await reservationRepo.findBy({
      status: ReservationStatus.PENDING,
    });

    const trulyExpired = expired.filter((reservation) => reservation.expiresAt.getTime() <= now.getTime());
    for (const reservation of trulyExpired) {
      const concert = await concertRepo.findOneBy({ id: reservation.concertId });
      if (concert) {
        concert.availableStock += 1;
        await concertRepo.save(concert);
      }
      await reservationRepo.remove(reservation);
    }

    await queryRunner.commitTransaction();
    return trulyExpired.length;
  } catch (error) {
    await queryRunner.rollbackTransaction();
    throw error;
  } finally {
    await queryRunner.release();
  }
};
