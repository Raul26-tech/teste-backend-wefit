import {
  CreateRegistrationPayload,
  createRegistrationSchema,
} from "../dtos/create-registration.dto";
import {
  CreatedRegistration,
  IRegistrationRepository,
} from "../interfaces/registration.repository.interface";
import { Conflict } from "../../../config/errors/Conflict";

export class CreateRegistrationService {
  constructor(
    private readonly registrationRepository: IRegistrationRepository,
  ) {}

  async createRegistration(
    data: CreateRegistrationPayload,
  ): Promise<CreatedRegistration> {
    const validatedData = createRegistrationSchema.parse({
      ...data,
    });

    const existingRegistration = await this.registrationRepository.findByEmail(
      validatedData.email,
    );

    if (existingRegistration) {
      throw new Conflict("O email informado já está em uso.");
    }

    const { confirmEmail: _confirmEmail, ...parsedData } = validatedData;

    return this.registrationRepository.create(parsedData);
  }
}
