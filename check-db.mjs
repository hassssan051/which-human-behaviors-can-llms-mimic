import postgres from "postgres";

const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error("DATABASE_URL is missing");
}

const sql = postgres(url, {
  prepare: false,
  max: 1,
});

try {
  const connection = await sql.unsafe(`
    select
      current_database() as database,
      current_user as user,
      current_schema() as schema,
      to_regclass('public.cohorts') as cohorts_table
  `);

  console.log("CONNECTION:");
  console.log(connection);

  const cohorts = await sql.unsafe(`
    select id, name
    from public.cohorts
    limit 5
  `);

  console.log("COHORT QUERY:");
  console.log(cohorts);
} catch (error) {
  console.error("DATABASE ERROR:");
  console.error(error);
} finally {
  await sql.end();
}