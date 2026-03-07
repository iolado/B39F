import { Router } from "express";
import db from "#db/client";

const foldersRouter = Router();

/*
GET /folders
Returns all folders.
*/
foldersRouter.get("/", async (req, res, next) => {
  try {
    const { rows } = await db.query("SELECT * FROM folders ORDER BY id");
    res.status(200).send(rows);
  } catch (error) {
    next(error);
  }
});

/*
GET /folders/:id
Returns one folder and all related files as an array using json_agg.
If folder doesn't exist, return 404.
*/
foldersRouter.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    const sql = `
      SELECT
        folders.id,
        folders.name,
        COALESCE(
          json_agg(files.* ORDER BY files.id) FILTER (WHERE files.id IS NOT NULL),
          '[]'
        ) AS files
      FROM folders
      LEFT JOIN files ON folders.id = files.folder_id
      WHERE folders.id = $1
      GROUP BY folders.id
    `;
    const {
      rows: [folder],
    } = await db.query(sql, [id]);

    if (!folder) {
      return res.status(404).send({ error: "Folder not found." });
    }

    return res.status(200).send(folder);
  } catch (error) {
    return next(error);
  }
});

/*
POST /folders/:id/files
Creates a file inside a folder after validating:
1) folder exists
2) request body is present
3) required fields exist
*/
foldersRouter.post("/:id/files", async (req, res, next) => {
  try {
    const { id } = req.params;

    const {
      rows: [folder],
    } = await db.query("SELECT * FROM folders WHERE id = $1", [id]);

    if (!folder) {
      return res.status(404).send({ error: "Folder not found." });
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).send({ error: "Request body is required." });
    }

    const { name, size } = req.body;
    if (name == null || size == null) {
      return res.status(400).send({ error: "Missing required fields." });
    }

    const insertSQL = `
      INSERT INTO files (name, size, folder_id)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const {
      rows: [file],
    } = await db.query(insertSQL, [name, size, id]);

    return res.status(201).send(file);
  } catch (error) {
    return next(error);
  }
});

export default foldersRouter;
