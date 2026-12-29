/**
 * Express config file
 */
import express, { json } from "express";
import shortenerRouter from "./routes/shortenerRoutes.js";
import errorHandler from "./middlewares/error.js";

const app = express();

app.use(json());

app.use('/', shortenerRouter);

app.use(errorHandler);

export default app;