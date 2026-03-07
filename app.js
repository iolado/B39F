import express from "express";
import filesRouter from "#routes/files";
import foldersRouter from "#routes/folders";

const app = express();

/*
Parse incoming JSON request bodies so req.body is available in POST routes.
*/
app.use(express.json());

/*
Mount file routes under /files.
Example: GET /files
*/
app.use("/files", filesRouter);

/*
Mount folder routes under /folders.
Examples:
- GET /folders
- GET /folders/:id
- POST /folders/:id/files
*/
app.use("/folders", foldersRouter);

/*
Central error handler:
Any uncaught route error ends up here.
*/
app.use((error, req, res, next) => {
  if (error.code === "23505") {
    return res.status(400).send({ error: "File already exists in this folder." });
  }
  return res.status(500).send({ error: "Internal server error." });
});

export default app;
