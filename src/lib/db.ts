import { Pool } from "pg";

export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  created_at: string;
}

const globalForPg = globalThis as unknown as {
  pgPool?: Pool;
  schemaReadyPromise?: Promise<void>;
};

function getConnectionString(): string {
  const directUrl =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.POSTGRES_URL_NON_POOLING;

  if (directUrl) {
    return directUrl;
  }

  // Fallback jika integrasi Vercel Marketplace memakai custom prefix
  const prefixedKey = Object.keys(process.env).find(
    (key) =>
      (key.endsWith("_DATABASE_URL") || key.endsWith("_POSTGRES_URL")) &&
      Boolean(process.env[key])
  );

  if (prefixedKey && process.env[prefixedKey]) {
    return process.env[prefixedKey]!;
  }

  throw new Error(
    "Environment variable DATABASE_URL atau POSTGRES_URL belum diatur."
  );
}

function getPool(): Pool {
  if (globalForPg.pgPool) {
    return globalForPg.pgPool;
  }

  const connectionString = getConnectionString();
  const isLocal =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");
  const sslDisabled = connectionString.includes("sslmode=disable");

  const pool = new Pool({
    connectionString,
    max: 5,
    ssl: isLocal || sslDisabled ? false : { rejectUnauthorized: false },
  });

  globalForPg.pgPool = pool;
  return pool;
}

const INITIAL_PRODUCTS = [
  {
    name: "Kebab Daging Sapi Original",
    price: 18000,
    description:
      "Irisan daging sapi panggang, selada segar, tomat, dan saus racikan spesial.",
  },
  {
    name: "Kebab Ayam Keju Lumer",
    price: 20000,
    description:
      "Ayam fillet panggang berbumbu dengan lelehan keju cheddar dan mayones gurih.",
  },
  {
    name: "Kebab Jumbo Double Meat",
    price: 26000,
    description:
      "Porsi ekstra daging sapi dan ayam dalam tortila panggang renyah.",
  },
  {
    name: "Samosa Daging (3 pcs)",
    price: 15000,
    description:
      "Kulit renyah isi daging cincang rempah dan kentang, cocok untuk camilan.",
  },
];

async function initSchema(): Promise<void> {
  const pool = getPool();
  const client = await pool.connect();

  try {
    const check = await client.query<{ table_name: string | null }>(
      "SELECT to_regclass('public.products') AS table_name"
    );
    const tableExisted = Boolean(check.rows[0]?.table_name);

    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        price INTEGER NOT NULL CHECK (price >= 0),
        description VARCHAR(300) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    if (!tableExisted) {
      for (const item of INITIAL_PRODUCTS) {
        await client.query(
          "INSERT INTO products (name, price, description) VALUES ($1, $2, $3)",
          [item.name, item.price, item.description]
        );
      }
    }
  } finally {
    client.release();
  }
}

export async function ensureSchema(): Promise<void> {
  if (!globalForPg.schemaReadyPromise) {
    globalForPg.schemaReadyPromise = initSchema().catch((err) => {
      globalForPg.schemaReadyPromise = undefined;
      throw err;
    });
  }

  return globalForPg.schemaReadyPromise;
}

export async function listProducts(): Promise<Product[]> {
  await ensureSchema();
  const pool = getPool();
  const result = await pool.query<Product>(
    "SELECT id, name, price, description, created_at FROM products ORDER BY id DESC"
  );
  return result.rows;
}

export async function createProduct(input: {
  name: string;
  price: number;
  description: string;
}): Promise<Product> {
  await ensureSchema();
  const pool = getPool();
  const result = await pool.query<Product>(
    `INSERT INTO products (name, price, description)
     VALUES ($1, $2, $3)
     RETURNING id, name, price, description, created_at`,
    [input.name, input.price, input.description]
  );
  return result.rows[0];
}

export async function deleteProduct(id: number): Promise<boolean> {
  await ensureSchema();
  const pool = getPool();
  const result = await pool.query("DELETE FROM products WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function checkDatabaseHealth(): Promise<{
  connected: boolean;
  productCount: number;
  latencyMs: number;
}> {
  const startedAt = Date.now();
  await ensureSchema();
  const pool = getPool();
  const result = await pool.query<{ total: number }>(
    "SELECT COUNT(*)::int AS total FROM products"
  );
  return {
    connected: true,
    productCount: result.rows[0]?.total ?? 0,
    latencyMs: Date.now() - startedAt,
  };
}
