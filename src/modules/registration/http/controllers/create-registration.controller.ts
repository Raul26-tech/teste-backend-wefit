import { Request, Response } from "express";
import { CreateRegistrationService } from "../../services/create-registration.service";

export class CreateRegistrationController {
  constructor(
    private readonly createRegistrationService: CreateRegistrationService,
  ) {}

  async handle(request: Request, response: Response): Promise<Response> {
    const {
      profileType,
      cnpj,
      responsibleCpf,
      name,
      cellphone,
      phone,
      email,
      confirmEmail,
      zipCode,
      street,
      number,
      complement,
      city,
      neighborhood,
      state,
      termsAccepted,
    } = request.body;

    const createdRegistration =
      await this.createRegistrationService.createRegistration({
        profileType,
        cnpj,
        responsibleCpf,
        name,
        cellphone,
        phone,
        email,
        confirmEmail,
        zipCode,
        street,
        number,
        complement,
        city,
        neighborhood,
        state,
        termsAccepted,
      });

    return response.status(201).json(createdRegistration);
  }
}
