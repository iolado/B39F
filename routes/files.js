import { Router } from "express";
import db from "#db/client";

const filesRouter = Router();

/*
This router handles all file-listing behavior.
Keeping this in its own file makes app.js smaller and easier to scan.
*/
filesRouter.get("/", async (req, res, next) => {
  try {
    const sql = `
      SELECT
        files.*,
        folders.name AS folder_name
      FROM files
      JOIN folders ON files.folder_id = folders.id
      ORDER BY files.id
    `;
    const { rows } = await db.query(sql);
    res.status(200).send(rows);
  } catch (error) {
    next(error);
  }
});

export default filesRouter;
