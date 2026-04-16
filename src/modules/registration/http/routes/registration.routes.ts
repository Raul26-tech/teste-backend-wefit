import { Router } from "express";
import { CreateRegistrationController } from "../controllers/create-registration.controller";
import { RegistrationRepository } from "../../repositories/registration.repository";
import { CreateRegistrationService } from "../../services/create-registration.service";

const registrationRoutes = Router();

const registrationRepository = new RegistrationRepository();
const createRegistrationService = new CreateRegistrationService(
  registrationRepository,
);
const createRegistrationController = new CreateRegistrationController(
  createRegistrationService,
);

registrationRoutes.post(
  "/",
  (request, response, next) => {
    createRegistrationController
      .handle(request, response)
      .then(() => undefined)
      .catch(next);
  },
);

export { registrationRoutes };
