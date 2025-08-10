const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const pg = require("pg");
const Pool = pg.Pool;
const fs = require("fs");

const app = express();

app.use(cors());

app.use(express.json());

const pool = new Pool({
  user: "myuser",
  host: "localhost",
  database: "mydb",
  password: "mypassword",
  port: 5432,
});

const fileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "images/");
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

const upload = multer({ storage: fileStorage });

app.use(express.static(path.join(__dirname, "../frontend")));

app.post("/upload", upload.single("image"), async (req, res) => {
  try {
    const data = req.body;
    const fileName = req.file.originalname;

    const result = await pool.query(
      `INSERT INTO pictures (name, description, path) VALUES ($1, $2, $3)`,
      [data.name, data.description, fileName]
    );

    if (result) {
      res.send({ success: true });
    } else {
      res.send({ success: false });
    }
  } catch (error) {
    console.log(error);
    res.send({ success: false });
  }
});

app.get("/list-images", async (_, res) => {
  const result = await pool.query("SELECT * FROM pictures");
  const imageList = await result.rows;
  res.send({ status: 200, imageList });
});

app.get("/image/:name", async (req, res) => {
  const imageName = req.params.name;
  if (!imageName) {
    console.log("Missing image name");
    return res.status(400).send({ status: 400, message: "Missing image name" });
  }

  try {
    const imagePath = path.join(__dirname, "images", imageName);
    const image = fs.readFileSync(imagePath);
    res.writeHead(200, { "Content-Type": "image/jpeg" });
    res.end(image);
  } catch (err) {
    console.error(err);
    res.status(404).send({ status: 404, message: "Image not found" });
  }
});

app.delete("/image-delete", async (req, res) => {
  const id = req.body.id;

  const query = await pool.query(`SELECT path FROM pictures WHERE id = ${id}`);
  const imageFileName = query.rows[0].path;
  const imagePath = path.join(__dirname, "images", imageFileName);
  fs.unlink(imagePath, ()=>{
    console.log('Image deleted')
  });

  if (!id) {
    res.send({ status: 400 });
  } else {
    await pool.query(`DELETE FROM pictures WHERE id = ${id}`);
    res.send({ status: 200 });
  }
});

app.listen(4453, () => {
  console.log("Run at http://localhost:4453");
});
