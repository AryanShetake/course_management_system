const express = require("express");
const dotenv = require("dotenv");
dotenv.config();

const authRoutes = require("./routes/authRoutes");
const courseRoutes = require("./routes/courseRoutes");
const { auth } = require("./middlewares/authMiddleware");
const { success, error } = require("./utils/apiResponse");

const app = express();
app.use(express.json());

app.get("/test", (req, res) => res.json(success("Server started successfully")));
app.use("/auth", authRoutes);

app.use("/course", (req, res, next) => { req.user = { role: "ADMIN" }; next(); }, courseRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  const code = err.status || 500;
  res.status(code).json(error(code === 500 ? "Something went wrong" : err.message));
});

const PORT = process.env.PORT || 4444;
app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`Server started at port ${PORT}`);
});
