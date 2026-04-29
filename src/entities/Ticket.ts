import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Concert } from "./Concert";

@Entity({ name: "tickets" })
export class Ticket {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "integer" })
  concertId!: number;

  @ManyToOne(() => Concert, (concert) => concert.tickets, { onDelete: "CASCADE" })
  @JoinColumn({ name: "concertId" })
  concert!: Concert;

  @Column({ type: "varchar", length: 30, default: "General" })
  category!: string;
}
