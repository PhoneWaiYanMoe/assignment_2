# Day 2 Assignment - Concert Ticket API

## Stack
- Node.js + TypeScript + Express
- TypeORM with SQLite (`synchronize: false`)

## Run
```bash
npm install
npm run dev
```

Server starts on `http://localhost:3000`.

## Endpoints
- `GET /concerts` -> list concerts and available stock.
- `POST /reserve` with body `{ "concertId": 1, "userId": "u-1" }` -> create 5-minute pending reservation.
- `POST /purchase` with body `{ "reservationId": 1 }` -> convert reservation from `PENDING` to `COMPLETED`.
- `POST /cleanup` -> release expired pending reservations back to stock.

## Migrations
This project uses migrations only (no synchronize):
- `1710000000000-InitialSchema.ts`
  - creates `concerts`, `reservations`, and `tickets`.
  - adds B-Tree index on `tickets.concertId`.
  - adds partial index on `reservations.status` where status = `PENDING`.
- `1710000001000-AddTicketCategory.ts`
  - adds `category` column to `tickets` (default `General`).

Run migrations:
```bash
npm run migration:run
```

## Double-Selling Prevention
`POST /reserve` uses a transaction (`queryRunner.startTransaction()`):
1. Load concert.
2. Check `availableStock > 0`.
3. Decrement stock.
4. Save pending reservation.
5. Commit.

If any step fails, rollback runs so stock is restored and no half-written state remains.

## Rollback Proof
Run:
```bash
npm run proof:rollback
```

This script intentionally throws an error after stock decrement and reservation write in the same transaction, then verifies stock after rollback equals stock before transaction.

## EXPLAIN QUERY PLAN Proof
Run:
```bash
npm run proof:explain
```

Expected output includes usage of `IDX_reservations_pending_only` for queries filtering pending reservations.

## Why Partial Index Instead Of Full Status Index?
A normal index on `status` stores pointers for all statuses (`PENDING`, `COMPLETED`, etc.). Cleanup only scans `PENDING`, so most entries are wasted when data grows.  
A partial index stores only rows where `status = 'PENDING'`, making the index smaller and cheaper to scan and update for the cleanup workload.

## How AI Helped / Hindered
- Helped: generated boilerplate quickly (entity/service/controller scaffolding).
- Hindered: required manual checks to ensure transaction boundaries and migration/index correctness matched assignment constraints.
