import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Reservation } from "./Reservation";
import { Ticket } from "./Ticket";

@Entity({ name: "concerts" })
export class Concert {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 120 })
  name!: string;

  @Column({ type: "integer", default: 0 })
  availableStock!: number;

  @OneToMany(() => Reservation, (reservation) => reservation.concert)
  reservations!: Reservation[];

  @OneToMany(() => Ticket, (ticket) => ticket.concert)
  tickets!: Ticket[];
}
