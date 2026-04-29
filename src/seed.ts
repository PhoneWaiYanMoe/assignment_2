import { AppDataSource } from "./data-source";
import { Concert } from "./entities/Concert";
import { Ticket } from "./entities/Ticket";

export const seedIfEmpty = async (): Promise<void> => {
  const concertRepo = AppDataSource.getRepository(Concert);
  const ticketRepo = AppDataSource.getRepository(Ticket);

  const count = await concertRepo.count();
  if (count > 0) {
    return;
  }

  const concerts = concertRepo.create([
    { name: "Cold Moon Live", availableStock: 10 },
    { name: "Neon Fire Festival", availableStock: 6 },
    { name: "Orchestra of Light", availableStock: 4 },
  ]);
  await concertRepo.save(concerts);

  const tickets = ticketRepo.create(
    concerts.map((concert) => ({
      concertId: concert.id,
      category: "General",
    })),
  );
  await ticketRepo.save(tickets);
};
