import { v4 as uuidv4 } from "uuid";
import { findAllClosingProcesses } from "@/repositories/ClosingProcessRepository";
import {
  findDocumentsByProcessAndType,
  bulkCreateClosingDocuments,
} from "@/repositories/ClosingDocumentRepository";
import { findOneUser } from "@/repositories/UserRepository";

export const seedClosingDocuments = async () => {
  console.log("Seeding closing documents");
  const procsResp = await findAllClosingProcesses({ where: {}, limit: 500 });
  const procs = Array.isArray(procsResp) ? procsResp : procsResp?.rows ?? [];
  const toCreate: any[] = [];

  for (const proc of procs) {
    const existing = await findDocumentsByProcessAndType(proc.id, "MOU");
    if (existing?.length) continue;

    const uploader = await findOneUser({ where: { id: proc.buyer_id } }).catch(
      () => null
    );
    const uploaded_by = uploader?.id || null;

    toCreate.push({
      id: uuidv4(),
      closing_process_id: proc.id,
      type: "MOU",
      uploaded_by,
      url: `https://example.test/seeded/mou/${proc.id}.pdf`,
      name: `MOU ${proc.id}`,
      status: "UPLOADED",
      provider_meta: { seeded: true },
      created_at: new Date(),
      updated_at: new Date(),
    });
  }

  if (!toCreate.length) {
    console.log("→ No closing documents to create");
    return;
  }

  try {
    await bulkCreateClosingDocuments(toCreate);
    console.log(`Created ${toCreate.length} closing documents`);
  } catch (err) {
    console.error("bulkCreateClosingDocuments failed", err);
  }
};

if (require.main === module) {
  seedClosingDocuments().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
