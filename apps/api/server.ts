import Fastify from "fastify";
import staticFiles from "@fastify/static";
import pg from "pg";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { emptyProfile } from "../../packages/model.ts";
import type { Action, Profile } from "../../packages/model.ts";
import { catalog, change, expire } from "../../packages/learning/learning.ts";

const api = Fastify({ bodyLimit: 12_000 });
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
db.on("error", (error) => api.log.warn(error, "Conexión inactiva interrumpida"));
await db.query(
  "CREATE TABLE IF NOT EXISTS profiles(id uuid PRIMARY KEY, data jsonb NOT NULL); CREATE TABLE IF NOT EXISTS receipts(profile uuid REFERENCES profiles(id), request uuid, PRIMARY KEY(profile,request))",
);
const uuid = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
api.get("/api/health", async () => {
  await db.query("SELECT 1");
  return { ok: true };
});
api.route({
  method: ["GET", "POST"],
  url: "/api/profile",
  handler: async (req, reply) => {
    const write = req.method === "POST";
    const body = req.body as
      { request: string; version: number; action: Action } | undefined;
    if (
      write &&
      (!req.headers["content-type"]?.startsWith("application/json") ||
        !body ||
        !uuid.test(body.request) ||
        !Number.isInteger(body.version) ||
        typeof body.action?.type !== "string")
    )
      return reply.code(400).send({ error: "Solicitud inválida." });
    const cookie = req.headers.cookie?.match(
      /(?:^|;\s*)academia=([a-f\d-]+)(?:;|$)/i,
    )?.[1];
    const conn = await db.connect();
    try {
      await conn.query("BEGIN");
      let id = cookie && uuid.test(cookie) ? cookie : "";
      let p: Profile | undefined = id
        ? (
            await conn.query(
              "SELECT data FROM profiles WHERE id=$1 FOR UPDATE",
              [id],
            )
          ).rows[0]?.data
        : undefined;
      if (!p) {
        if (write) {
          await conn.query("ROLLBACK");
          return reply
            .code(401)
            .send({ error: "Recargá para abrir tu perfil local." });
        }
        id = randomUUID();
        p = emptyProfile();
        await conn.query("INSERT INTO profiles VALUES($1,$2)", [id, p]);
        reply.header(
          "Set-Cookie",
          "academia=" +
            id +
            "; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000",
        );
      }
      const expired = expire(p, Date.now());
      let updated = expired;
      let conflict = false;
      if (write && body) {
        const seen = await conn.query(
          "SELECT 1 FROM receipts WHERE profile=$1 AND request=$2",
          [id, body.request],
        );
        if (!seen.rowCount) {
          if (p.version !== body.version) conflict = true;
          else {
            try {
              change(p, body.action);
            } catch (error) {
              await conn.query("ROLLBACK");
              return reply.code(400).send({ error: (error as Error).message });
            }
            await conn.query("INSERT INTO receipts VALUES($1,$2)", [
              id,
              body.request,
            ]);
            updated = true;
          }
        }
      }
      if (updated) {
        p.version++;
        await conn.query("UPDATE profiles SET data=$1 WHERE id=$2", [p, id]);
      }
      await conn.query("COMMIT");
      reply.header("Cache-Control", "no-store");
      if (conflict)
        return reply
          .code(409)
          .send({
            profile: p,
            error:
              "Otra pestaña actualizó tu perfil. Se recargó el estado. Repetí la acción si corresponde.",
          });
      return write ? { profile: p } : { profile: p, catalog };
    } catch (error) {
      await conn.query("ROLLBACK");
      throw error;
    } finally {
      conn.release();
    }
  },
});
await api.register(staticFiles, {
  root: fileURLToPath(new URL("../../dist/", import.meta.url)),
});
await api.listen({ port: Number(process.env.PORT ?? 8080), host: "0.0.0.0" });
