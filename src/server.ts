import express, { Request, Response } from "express";
import { Pool } from "pg";
import config from "./config/inex";
const app = express();


app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

const pool = new Pool({
  connectionString:config.connection_string
    
});

const initDB = async () => {
  try {
    await pool.query(`
CREATE TABLE  IF NOT EXISTS Users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'Student'
        CHECK (role IN ('Student', 'Instructor', 'Admin')),
    isBlocked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
  `);
  } catch (error) {
    console.log(error);
  }
};


initDB()

app.get("/", (req: Request, res: Response) => {
  // res.send('Hello World!')
  res.status(200).json({
    success: true,
    message: "this is root route",
    author: "Mehedi Hassan",
  });
});

app.listen(config.port, () => {
  console.log(`Example app listening on port ${config.port}`);
});
