// 운영 DB 마이그레이션: DATABASE_URL=... npm run db:migrate
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL이 필요합니다.");
const client = postgres(url, { max: 1 });
await migrate(drizzle(client), { migrationsFolder: "db/migrations" });
await client.end();
console.log("마이그레이션 완료");
