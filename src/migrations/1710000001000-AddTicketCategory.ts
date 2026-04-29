import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTicketCategory1710000001000 implements MigrationInterface {
  name = "AddTicketCategory1710000001000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "tickets"
      ADD COLUMN "category" varchar(30) NOT NULL DEFAULT ('General')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "tickets_tmp" (
        "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
        "concertId" integer NOT NULL,
        CONSTRAINT "FK_ticket_concert" FOREIGN KEY ("concertId") REFERENCES "concerts" ("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      INSERT INTO "tickets_tmp" ("id", "concertId")
      SELECT "id", "concertId" FROM "tickets"
    `);
    await queryRunner.query(`DROP TABLE "tickets"`);
    await queryRunner.query(`ALTER TABLE "tickets_tmp" RENAME TO "tickets"`);
  }
}
