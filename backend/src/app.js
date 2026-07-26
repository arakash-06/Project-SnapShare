const express = require("express");
const path = require("path");
const cors = require("cors");

const eventRoutes = require("./routes/eventRoutes");
const photoRoutes = require("./routes/photoRoutes");
const folderRoutes = require("./routes/folderRoutes");
const faceRoutes = require("./routes/faceRoutes");
const authRoutes = require("./routes/authRoutes");
const studioRoutes = require("./routes/studioRoutes");
const userRoutes = require("./routes/userRoutes");
const leadRoutes = require("./routes/leadRoutes");
const quoteRoutes = require("./routes/quoteRoutes");
const contractRoutes = require("./routes/contractRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");

const app = express();

app.use(express.json());
app.use(cors());

// Home Route
app.get("/", (req, res) => {
  res.send("SnapShare Backend Running");
});

// Event Routes
app.use("/event", eventRoutes);

// Photo Routes
app.use("/photos", photoRoutes);

// Folder Routes
app.use("/folder", folderRoutes);

// Face Routes
app.use("/api/face", faceRoutes);
 
app.use("/api/auth", authRoutes);
app.use("/api/studios", studioRoutes);
app.use("/api/users", userRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/quotes", quoteRoutes);
app.use("/api/contracts", contractRoutes);
app.use("/api/invoices", invoiceRoutes);

// Serve Uploaded Images
app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "../uploads")
  )
);

module.exports = app;