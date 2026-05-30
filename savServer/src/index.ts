import { Hono } from 'hono'
import { readdir } from "node:fs/promises";
import { HTTPException } from 'hono/http-exception'

const app = new Hono()

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

app.get("/download/:save", async (c) => {
  const save = c.req.param("save")
  const file = Bun.file(`../saves/${save}`)

  if (!await file.exists()) {
    throw new HTTPException(404, { message: "File not found"})
  }

  c.header("Content-Type", "application/octet-stream")
  c.header("Content-Disposition", `attachment; filename=${save}`)

  return c.body(await file.arrayBuffer())

})

app.get("/saves", async (c) => {
  const files = await readdir("../saves");
  return c.json(files);
})

app.post("/upload", async (c) => {
  const body = await c.req.parseBody();
  const data = body["file"] as File;

  await Bun.write(`../saves/${data.name}`, data)
  return c.json({ message: "File uploaded successfully" })
})

export default app
