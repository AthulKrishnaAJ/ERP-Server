import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";

await connectDB();
app.listen(process.env.PORT || 5000, () => console.log("Server running on " + (process.env.PORT || 5000)));
