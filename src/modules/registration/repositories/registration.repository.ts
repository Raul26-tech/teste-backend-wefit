import { randomUUID } from "node:crypto";
import { Pool, RowDataPacket } from "mysql2/promise";
import { dbPool } from "../../../config/database/connection-db";
import { CreateRegistrationDto } from "../dtos/create-registration.dto";
import {
  CreatedRegistration,
  IRegistrationRepository,
  RegistrationSummary,
} from "../interfaces/registration.repository.interface";

type RegistrationRow = RowDataPacket & RegistrationSummary;

export class RegistrationRepository implements IRegistrationRepository {
  constructor(private readonly db: Pool = dbPool) {}

  async findByEmail(email: string): Promise<RegistrationSummary | null> {
    const [rows] = await this.db.query<RegistrationRow[]>(
      "SELECT id, email FROM registrations WHERE email = ? LIMIT 1",
      [email],
    );

    return rows[0] ?? null;
  }

  async create(data: CreateRegistrationDto): Promise<CreatedRegistration> {
    const id = randomUUID();

    await this.db.execute(
      `
      INSERT INTO registrations (
        id,
        profile_type,
        cnpj,
        responsible_cpf,
        name,
        cellphone,
        phone,
        email,
        zip_code,
        street,
        number,
        complement,
        city,
        neighborhood,
        state,
        terms_accepted
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        id,
        data.profileType,
        data.cnpj ?? null,
        data.responsibleCpf ?? null,
        data.name,
        data.cellphone,
        data.phone ?? null,
        data.email,
        data.zipCode,
        data.street,
        data.number,
        data.complement ?? null,
        data.city,
        data.neighborhood,
        data.state,
        data.termsAccepted,
      ],
    );

    return {
      id,
      ...data,
    };
  }
}
