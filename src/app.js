const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ limit: "10mb", extended: true }));

app.use("/api/status", require("./routes/statusRoutes"));
app.use("/api/service-depts", require("./routes/serviceDeptRoutes"));
app.use("/api/campuses", require("./routes/campusRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/staff", require("./routes/staffRoutes"));
app.use("/api/service-types", require("./routes/serviceTypeRoutes"));
app.use("/api/department-person", require("./routes/serviceDeptPersonRoutes"));
app.use("/api", require("./routes/serviceRequestTypeRoutes"));
app.use("/api", require("./routes/typeWisePersonRoutes"));
app.use("/api", require("./routes/serviceRequestRoutes"));
app.use("/api", require("./routes/serviceRequestReplyRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));


app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});


app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

module.exports = app; 
