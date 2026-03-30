import { v4 as uuidv4 } from "uuid";
import { findAllClosingProcesses } from "@/repositories/ClosingProcessRepository";
import {
  findAdminNotesByProcess,
  bulkCreateAdminNotes,
} from "@/repositories/AdminNoteRepository";
import { findAllUser } from "@/repositories/UserRepository";

export const seedAdminNotes = async () => {
  console.log("Seeding admin notes");

  const procsResp = await findAllClosingProcesses({ where: {}, limit: 500 });
  const procs = Array.isArray(procsResp) ? procsResp : procsResp?.rows ?? [];
  const adminsResp = await findAllUser({
    where: { role: "OPS" },
    limit: 1,
  }).catch(() => []);
  const admins = Array.isArray(adminsResp)
    ? adminsResp
    : adminsResp?.rows ?? [];
  let adminId = admins[0]?.id;

  if (!adminId) {
    const anyUserResp = await findAllUser({ limit: 1 }).catch(() => []);
    const anyUser = Array.isArray(anyUserResp)
      ? anyUserResp[0]
      : anyUserResp?.rows?.[0];
    if (anyUser && anyUser.id) {
      adminId = anyUser.id;
    }
  }

  if (!adminId) {
    const newAdmin = {
      id: uuidv4(),
      email: `seed-ops+${Date.now()}@example.test`,
      full_name: "Seed OPS",
      role: "OPS",
      password: "ChangeMe123!",
      created_at: new Date(),
      updated_at: new Date(),
    };
    await (await import("@/repositories/UserRepository"))
      .createUser(newAdmin)
      .catch((e) => {
        throw e;
      });
    adminId = newAdmin.id;
  }

  const toCreate: any[] = [];
  for (const proc of procs) {
    const exists = await findAdminNotesByProcess(proc.id);
    if (exists?.length) continue;

    toCreate.push({
      id: uuidv4(),
      closing_process_id: proc.id,
      author_id: adminId,
      content: `Seed note for process ${proc.id}`,
      visibility: "internal",
      created_at: new Date(),
    });
  }

  if (!toCreate.length) {
    console.log("No admin notes to create");
    return;
  }

  try {
    await bulkCreateAdminNotes(toCreate);
    console.log(`Created ${toCreate.length} admin notes`);
  } catch (err) {
    console.error("bulkCreateAdminNotes failed", err);
  }
};

if (require.main === module) {
  seedAdminNotes().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
