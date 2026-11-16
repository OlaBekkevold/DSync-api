import { Hono } from 'hono'
import { readdir } from "node:fs/promises";
import path = require('path');
import { HTTPException } from 'hono/http-exception'
import { getRouterName, showRoutes } from 'hono/dev'

const app = new Hono()

const SAVEDIR = process.env.SAVEDIR ?? "/data/saves";

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

app.get("/saves", async (c) => {
  const files = await readdir(SAVEDIR);
  return c.text(files.join("\n"));
})

app.get("/download/:save", async (c) => {
  const save = c.req.param("save")
  const file = Bun.file(`${SAVEDIR}/${save}`)
  console.log(getRouterName(app))

  if (!await file.exists()) {
    throw new HTTPException(404, { message: "File not found"})
  }

  c.header("Content-Type", "application/octet-stream")
  c.header("Content-Disposition", `attachment; filename=${save}`)

  return c.body(await file.arrayBuffer())

})

app.post("/upload", async (c) => {
  const body = await c.req.parseBody();
  const data = body["file"] as File;
  const filename = path.basename(data.name);

  await Bun.write(`${SAVEDIR}/${filename}`, data)
  return c.json({ status: "200", message: "File uploaded successfully" })
})

app.delete("/delete/:save", async (c) => {
  console.log(getRouterName(app))
  const save = c.req.param("save");
  const file = Bun.file(`${SAVEDIR}/${save}`);


    if (!await file.exists()) {
      console.log("File not found");
      throw new HTTPException(404, { message: "File not found" });
    }

    await file.delete();
    return c.json({ status: "200", message: "File deleted successfully" });
})

app.onError((err, c) => {
  if (err instanceof HTTPException) {
    return err.getResponse();
  }
  console.error(err);
  return c.json({ status: "500", message: "Internal Server Error" }, 500);
})
export default app
