import express from "express";
import { checkDatabaseConnection } from "./config/database/connection-db";
import { errorHandler } from "./config/errors/error-handler";
import { routes } from "./routes";

const app = express();

const port = process.env.PORT || 3333;

app.use(express.json());

app.get("/ping", (req, res) => {
  return res.send("pong");
});

app.use(routes);
app.use(errorHandler);

async function bootstrap(): Promise<void> {
  await checkDatabaseConnection();

  app.listen(port, () => {
    console.log(`Escutando na porta ${port}`);
  });
}

bootstrap().catch((error: unknown) => {
  console.error("Falha ao iniciar aplicação:", error);
  process.exit(1);
});
