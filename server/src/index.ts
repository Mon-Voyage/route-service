import express from "express";
import routeOptimizer from "./routes/route";
import cors from 'cors'

const app = express();
app.use(express.json());

app.use(cors());

app.use("/api", routeOptimizer);

app.listen(3000, () => console.log("Server running on port 3000"));
