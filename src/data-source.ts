import "reflect-metadata";
import { DataSource } from "typeorm";
import { Concert } from "./entities/Concert";
import { Reservation } from "./entities/Reservation";
import { Ticket } from "./entities/Ticket";

export const AppDataSource = new DataSource({
  type: "sqlite",
  database: "concert.sqlite",
  entities: [Concert, Reservation, Ticket],
  migrations: ["src/migrations/*.ts"],
  synchronize: false,
  logging: false,
});
