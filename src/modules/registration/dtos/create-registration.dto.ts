import { z } from "zod";
import {
  isPhoneDigits,
  normalizeDigits,
  normalizeEmail,
  normalizeOptionalDigits,
  normalizeOptionalText,
  normalizeState,
  normalizeTrim,
  parseBooleanLike,
  validateCpfCnpj,
} from "../../../utils/zod-validation.utils";

export const createRegistrationSchema = z
  .object({
    profileType: z.enum(["person", "company"], {
      required_error: "Tipo de perfil é obrigatório",
    }),
    cnpj: z.preprocess(
      normalizeOptionalDigits,
      z
        .string()
        .refine((value) => value.length === 14 && validateCpfCnpj(value), {
          message: "CNPJ inválido",
        })
        .optional(),
    ),
    responsibleCpf: z
      .preprocess(
        normalizeDigits,
        z
          .string({ required_error: "CPF do responsável é obrigatório" })
          .refine((value) => value.length === 11 && validateCpfCnpj(value), {
            message: "CPF do responsável inválido",
          }),
      )
      .optional(),
    name: z.preprocess(
      normalizeTrim,
      z
        .string({ required_error: "Nome é obrigatório" })
        .min(1, "Nome é obrigatório"),
    ),
    cellphone: z.preprocess(
      normalizeDigits,
      z
        .string({ required_error: "Celular é obrigatório" })
        .refine(isPhoneDigits, {
          message: "Celular deve ter 10 ou 11 dígitos",
        }),
    ),
    phone: z.preprocess(
      normalizeOptionalDigits,
      z
        .string()
        .refine(isPhoneDigits, {
          message: "Telefone deve ter 10 ou 11 dígitos",
        })
        .optional(),
    ),
    email: z.preprocess(
      normalizeEmail,
      z
        .string({ required_error: "Email é obrigatório" })
        .email("Email inválido"),
    ),
    confirmEmail: z.preprocess(
      normalizeEmail,
      z
        .string({ required_error: "Confirmação de email é obrigatória" })
        .email("Confirmação de email inválida"),
    ),
    zipCode: z.preprocess(
      normalizeDigits,
      z
        .string({ required_error: "CEP é obrigatório" })
        .refine((value) => /^\d{8}$/.test(value), {
          message: "CEP deve ter 8 dígitos",
        }),
    ),
    street: z.preprocess(
      normalizeTrim,
      z
        .string({ required_error: "Logradouro é obrigatório" })
        .min(1, "Logradouro é obrigatório"),
    ),
    number: z.preprocess(
      normalizeTrim,
      z
        .string({ required_error: "Número é obrigatório" })
        .min(1, "Número é obrigatório"),
    ),
    complement: z.preprocess(normalizeOptionalText, z.string().optional()),
    city: z.preprocess(
      normalizeTrim,
      z
        .string({ required_error: "Cidade é obrigatória" })
        .min(1, "Cidade é obrigatória"),
    ),
    neighborhood: z.preprocess(
      normalizeTrim,
      z
        .string({ required_error: "Bairro é obrigatório" })
        .min(1, "Bairro é obrigatório"),
    ),
    state: z.preprocess(
      normalizeState,
      z
        .string({ required_error: "Estado é obrigatório" })
        .length(2, "Estado deve conter 2 caracteres"),
    ),
    termsAccepted: z
      .preprocess(
        parseBooleanLike,
        z.boolean({ required_error: "Aceite dos termos é obrigatório" }),
      )
      .refine((value) => value, {
        message: "Você precisa aceitar os termos",
      }),
  })
  .refine((data) => data.email === data.confirmEmail, {
    path: ["confirmEmail"],
    message: "Confirmação de email diferente do email informado",
  })
  .superRefine((data, context) => {
    if (data.profileType === "company" && !data.cnpj) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cnpj"],
        message: "CNPJ é obrigatório para perfil company",
      });
    }

    if (data.profileType === "person" && data.cnpj) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cnpj"],
        message: "CNPJ deve ser informado apenas para perfil company",
      });
    }
  });

export const createRegistrationDtoSchema = createRegistrationSchema.transform(
  ({ confirmEmail, ...dto }) => dto,
);

export type CreateRegistrationPayload = z.infer<
  typeof createRegistrationSchema
>;

export type CreateRegistrationDto = z.infer<typeof createRegistrationDtoSchema>;

export const validateCreateRegistrationDto = (
  input: unknown,
): CreateRegistrationDto => createRegistrationDtoSchema.parse(input);
