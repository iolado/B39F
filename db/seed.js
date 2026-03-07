import db from "#db/client";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  /*
  We insert 3 folders first and keep their ids.
  Then we insert at least 5 files for each folder.
  This guarantees every folder has related files for the tests.
  */
  const folderNames = ["Work", "Personal", "Archive"];
  const folderIds = [];

  for (const name of folderNames) {
    const insertFolderSQL = `
      INSERT INTO folders (name)
      VALUES ($1)
      RETURNING id
    `;
    const {
      rows: [folder],
    } = await db.query(insertFolderSQL, [name]);
    folderIds.push(folder.id);
  }

  /*
  We keep file names unique within each folder to satisfy:
  UNIQUE(name, folder_id)
  */
  const filesByFolder = [
    [
      ["project-plan.docx", 120],
      ["roadmap.pdf", 540],
      ["sprint-notes.txt", 42],
      ["budget.xlsx", 330],
      ["presentation.pptx", 810],
    ],
    [
      ["photo1.jpg", 1200],
      ["photo2.jpg", 1330],
      ["recipe.txt", 8],
      ["vacation-list.md", 16],
      ["taxes-2025.pdf", 420],
    ],
    [
      ["backup-jan.zip", 2200],
      ["backup-feb.zip", 2300],
      ["backup-mar.zip", 2400],
      ["old-notes.txt", 15],
      ["legacy-data.csv", 190],
    ],
  ];

  for (let i = 0; i < folderIds.length; i += 1) {
    const folderId = folderIds[i];
    const files = filesByFolder[i];

    for (const [name, size] of files) {
      const insertFileSQL = `
        INSERT INTO files (name, size, folder_id)
        VALUES ($1, $2, $3)
      `;
      await db.query(insertFileSQL, [name, size, folderId]);
    }
  }
}
