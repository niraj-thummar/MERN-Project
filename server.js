const app = require("./src/app");
const connectDB = require("./src/config/db");
const dotenv = require("dotenv");

dotenv.config();


if (!process.env.JWT_SECRET) {
  console.error(" ERROR: JWT_SECRET is not defined in .env file");
  process.exit(1);
}

if (!process.env.MONGO_URI) {
  console.error(" ERROR: MONGO_URI is not defined in .env file");
  process.exit(1);
}


connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
  console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
});
