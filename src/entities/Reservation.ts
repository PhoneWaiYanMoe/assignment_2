import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Concert } from "./Concert";

export enum ReservationStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
}

@Entity({ name: "reservations" })
export class Reservation {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "integer" })
  concertId!: number;

  @ManyToOne(() => Concert, (concert) => concert.reservations, { onDelete: "CASCADE" })
  @JoinColumn({ name: "concertId" })
  concert!: Concert;

  @Column({ type: "varchar", length: 64 })
  userId!: string;

  @Column({ type: "varchar", length: 20 })
  status!: ReservationStatus;

  @Column({ type: "datetime" })
  expiresAt!: Date;

  @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP" })
  createdAt!: Date;
}
