import express from "express";
import { AppDataSource } from "./data-source";
import { Concert } from "./entities/Concert";
import { cleanupExpiredReservations, completePurchase, reserveTicket } from "./services/reservation-service";
import { seedIfEmpty } from "./seed";

const app = express();
app.use(express.json());

app.get("/concerts", async (_req, res) => {
  const concerts = await AppDataSource.getRepository(Concert).find({
    select: ["id", "name", "availableStock"],
    order: { id: "ASC" },
  });
  res.json(concerts);
});

app.post("/reserve", async (req, res) => {
  try {
    const { concertId, userId } = req.body as { concertId?: number; userId?: string };
    if (!concertId || !userId) {
      return res.status(400).json({ message: "concertId and userId are required." });
    }

    const reservation = await reserveTicket(concertId, userId);
    return res.status(201).json(reservation);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Reservation failed.";
    const status = message === "No stock available." ? 409 : 400;
    return res.status(status).json({ message });
  }
});

app.post("/purchase", async (req, res) => {
  try {
    const { reservationId } = req.body as { reservationId?: number };
    if (!reservationId) {
      return res.status(400).json({ message: "reservationId is required." });
    }

    const reservation = await completePurchase(reservationId);
    return res.json(reservation);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Purchase failed.";
    return res.status(400).json({ message });
  }
});

app.post("/cleanup", async (_req, res) => {
  const released = await cleanupExpiredReservations();
  res.json({ released });
});

const start = async (): Promise<void> => {
  await AppDataSource.initialize();
  await AppDataSource.runMigrations();
  await seedIfEmpty();

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
  });
};

start().catch((error) => {
  console.error("Failed to start app:", error);
  process.exit(1);
});
