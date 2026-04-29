import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1710000000000 implements MigrationInterface {
  name = "InitialSchema1710000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "concerts" (
        "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
        "name" varchar(120) NOT NULL,
        "availableStock" integer NOT NULL DEFAULT (0)
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "reservations" (
        "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
        "concertId" integer NOT NULL,
        "userId" varchar(64) NOT NULL,
        "status" varchar(20) NOT NULL,
        "expiresAt" datetime NOT NULL,
        "createdAt" datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
        CONSTRAINT "FK_reservation_concert" FOREIGN KEY ("concertId") REFERENCES "concerts" ("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "tickets" (
        "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
        "concertId" integer NOT NULL,
        CONSTRAINT "FK_ticket_concert" FOREIGN KEY ("concertId") REFERENCES "concerts" ("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_tickets_concertId" ON "tickets" ("concertId")`);
    await queryRunner.query(`
      CREATE INDEX "IDX_reservations_pending_only"
      ON "reservations" ("status")
      WHERE "status" = 'PENDING'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_reservations_pending_only"`);
    await queryRunner.query(`DROP INDEX "IDX_tickets_concertId"`);
    await queryRunner.query(`DROP TABLE "tickets"`);
    await queryRunner.query(`DROP TABLE "reservations"`);
    await queryRunner.query(`DROP TABLE "concerts"`);
  }
}
