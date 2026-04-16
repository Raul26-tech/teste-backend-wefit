import assert from "node:assert/strict";
import test from "node:test";
import { ZodError } from "zod";
import { Conflict } from "../../../config/errors/Conflict";
import {
  CreateRegistrationDto,
  CreateRegistrationPayload,
} from "../dtos/create-registration.dto";
import {
  CreatedRegistration,
  IRegistrationRepository,
  RegistrationSummary,
} from "../interfaces/registration.repository.interface";
import { CreateRegistrationService } from "./create-registration.service";

const buildValidPayload = (): CreateRegistrationPayload => ({
  profileType: "company",
  cnpj: "11222333000181",
  responsibleCpf: "52998224725",
  name: "Empresa Exemplo",
  cellphone: "11999999999",
  phone: "1133334444",
  email: "contato@empresa.com",
  confirmEmail: "contato@empresa.com",
  zipCode: "01001000",
  street: "Praca da Se",
  number: "100",
  complement: "Sala 1",
  city: "Sao Paulo",
  neighborhood: "Se",
  state: "sp",
  termsAccepted: true,
});

type RepositoryMocks = {
  createCalls: CreateRegistrationDto[];
  findByEmailCalls: string[];
  repository: IRegistrationRepository;
};

const buildRepositoryMock = (
  findByEmailResult: RegistrationSummary | null,
): RepositoryMocks => {
  const createCalls: CreateRegistrationDto[] = [];
  const findByEmailCalls: string[] = [];

  const repository: IRegistrationRepository = {
    async findByEmail(email: string): Promise<RegistrationSummary | null> {
      findByEmailCalls.push(email);
      return findByEmailResult;
    },
    async create(data: CreateRegistrationDto): Promise<CreatedRegistration> {
      createCalls.push(data);
      return {
        id: "2d80bca5-57ff-4a7d-a50d-40e9cfa7386e",
        ...data,
      };
    },
  };

  return {
    createCalls,
    findByEmailCalls,
    repository,
  };
};

test("deve criar cadastro com sucesso", async () => {
  const { repository, findByEmailCalls, createCalls } = buildRepositoryMock(
    null,
  );
  const service = new CreateRegistrationService(repository);

  const result = await service.createRegistration(buildValidPayload());

  assert.equal(findByEmailCalls.length, 1);
  assert.equal(findByEmailCalls[0], "contato@empresa.com");

  assert.equal(createCalls.length, 1);
  assert.equal(createCalls[0].email, "contato@empresa.com");
  assert.equal(createCalls[0].state, "SP");
  assert.ok(!Object.prototype.hasOwnProperty.call(createCalls[0], "confirmEmail"));

  assert.equal(result.id, "2d80bca5-57ff-4a7d-a50d-40e9cfa7386e");
  assert.equal(result.email, "contato@empresa.com");
});

test("deve lancar Conflict quando email ja existir", async () => {
  const { repository, findByEmailCalls, createCalls } = buildRepositoryMock({
    id: "db8f2b3a-dd80-4076-bcf6-08b2f5fc8ec2",
    email: "contato@empresa.com",
  });
  const service = new CreateRegistrationService(repository);

  await assert.rejects(
    service.createRegistration(buildValidPayload()),
    (error: unknown): boolean => {
      assert.ok(error instanceof Conflict);
      assert.equal(error.message, "O email informado já está em uso.");
      return true;
    },
  );

  assert.equal(findByEmailCalls.length, 1);
  assert.equal(createCalls.length, 0);
});

test("deve falhar quando payload for invalido", async () => {
  const { repository, findByEmailCalls, createCalls } = buildRepositoryMock(
    null,
  );
  const service = new CreateRegistrationService(repository);
  const payload = buildValidPayload();

  payload.confirmEmail = "email-diferente@empresa.com";

  await assert.rejects(
    service.createRegistration(payload),
    (error: unknown): boolean => {
      assert.ok(error instanceof ZodError);
      return true;
    },
  );

  assert.equal(findByEmailCalls.length, 0);
  assert.equal(createCalls.length, 0);
});
