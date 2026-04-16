import { CreateRegistrationDto } from "../dtos/create-registration.dto";

export type RegistrationSummary = {
  id: string;
  email: string;
};

export type CreatedRegistration = CreateRegistrationDto & {
  id: string;
};

export interface IRegistrationRepository {
  findByEmail(email: string): Promise<RegistrationSummary | null>;
  create(data: CreateRegistrationDto): Promise<CreatedRegistration>;
}
