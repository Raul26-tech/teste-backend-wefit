import { Router } from "express";
import { registrationRoutes } from "../modules/registration/http/routes/registration.routes";

const routes = Router();

routes.use("/registrations", registrationRoutes);

export { routes };
