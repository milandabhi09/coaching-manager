require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const User = mongoose.model("User", new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
}));

const Student = mongoose.model("Student", new mongoose.Schema(
  {
    teacher: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    fee: { type: Number, required: true, min: 1 },
    presentDates: { type: [String], default: [] },
    paidMonths: { type: [String], default: [] },
  },
  { toJSON: { virtuals: true } }
));

function makeToken(user) {
  return jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: "1d" });
}

function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    req.userId = jwt.verify(token, process.env.JWT_SECRET).userId;
    next();
  } catch {
    res.status(401).json({ error: "Login karo" });
  }
}

app.post("/register", async (req, res) => {
  const email = String(req.body.email || "").toLowerCase().trim();
  const password = String(req.body.password || "");
  if (!email || password.length < 6) {
    return res.status(400).json({ error: "Email aur 6+ password zaroori hai" });
  }
  if (await User.findOne({ email })) {
    return res.status(409).json({ error: "Email pehle se registered hai" });
  }
  const user = await User.create({ email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: makeToken(user) });
});

app.post("/login", async (req, res) => {
  const email = String(req.body.email || "").toLowerCase().trim();
  const user = await User.findOne({ email });
  const ok = user && (await bcrypt.compare(String(req.body.password || ""), user.password));
  if (!ok) return res.status(401).json({ error: "Email ya password galat hai" });
  res.json({ token: makeToken(user) });
});

app.get("/students", auth, async (req, res) => {
  res.json(await Student.find({ teacher: req.userId }));
});

app.post("/students", auth, async (req, res) => {
  const { name, fee } = req.body;
  if (!name || !(Number(fee) > 0)) {
    return res.status(400).json({ error: "Name aur fees zaroori hai" });
  }
  res.status(201).json(await Student.create({ name, fee, teacher: req.userId }));
});

app.patch("/students/:id", auth, async (req, res) => {
  const { date, present, month, paid } = req.body;
  const add = {};
  const remove = {};
  if (/^\d{4}-\d{2}-\d{2}$/.test(date) && typeof present === "boolean") {
    (present ? add : remove).presentDates = date;
  }
  if (/^\d{4}-\d{2}$/.test(month) && typeof paid === "boolean") {
    (paid ? add : remove).paidMonths = month;
  }
  const student = await Student.findOneAndUpdate(
    { _id: req.params.id, teacher: req.userId },
    { $addToSet: add, $pull: remove },
    { returnDocument: "after" }
  );
  if (!student) return res.status(404).json({ error: "Student nahi mila" });
  res.json(student);
});

app.delete("/students/:id", auth, async (req, res) => {
  await Student.findOneAndDelete({ _id: req.params.id, teacher: req.userId });
  res.status(204).end();
});

mongoose
  .connect("mongodb://127.0.0.1:27017/coaching")
  .then(() => {
    app.listen(5000, () => console.log("MongoDB connected, server 5000 par"));
  })
  .catch((err) => console.log(err.message));