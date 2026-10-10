import express from "express";
import webinarRoutes from "./routes/webinar.routes";

const app = express();

app.use(express.json());

app.use("/webinar", webinarRoutes);

export default app;
