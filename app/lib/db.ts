import "server-only";
import postgres from "postgres";

const globalStore = globalThis as unknown as { appSql?: postgres.Sql };

export const hasDatabase = () => Boolean(process.env.DATABASE_URL?.trim());

export function db() {
  if (!globalStore.appSql) {
    const url = new URL(process.env.DATABASE_URL!.trim());
    const isLocal = ["localhost", "127.0.0.1"].includes(url.hostname);
    // Le client transmettrait ces paramètres (pgbouncer, channel_binding…) au serveur, qui peut les refuser.
    url.search = "";
    globalStore.appSql = postgres(url.toString(), {
      ssl: isLocal ? false : "require",
      max: 1,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false, // requis par le « pooler » de Supabase
    });
  }
  return globalStore.appSql;
}
