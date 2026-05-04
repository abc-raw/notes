import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL);

console.log("Connecting to database...");

export default sql;
