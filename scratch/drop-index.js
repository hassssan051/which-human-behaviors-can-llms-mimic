import postgres from "postgres";

async function run() {
  const sql = postgres("postgresql://postgres.xqgjnyvwoekwhllnhuxx:sKDtwHByAggEyyU7@aws-0-ap-south-1.pooler.supabase.com:5432/postgres");
  try {
    console.log("Dropping index...");
    await sql`DROP INDEX IF EXISTS observation_representation_evidence_unique`;
    console.log("Index dropped successfully.");
  } catch (err) {
    console.error("Error dropping index:", err);
  } finally {
    await sql.end();
  }
}

run();
