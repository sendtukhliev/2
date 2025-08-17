import express from "express";
import path from "path";
import routes from "./routes";

const app = express();
const PORT = process.env.PORT || 3000;

// JSON body parser
app.use(express.json());

// API роуты
app.use("/api", routes);

// Раздача React билда
app.use(express.static(path.join(__dirname, "../client/build")));

app.get("*", (_, res) => {
  res.sendFile(path.join(__dirname, "../client/build", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});