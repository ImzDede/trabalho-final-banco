import { z } from "zod";
import { paginationSchema, telefoneSchema } from "../utils/schemas";
import { HTTP_ERRORS } from "../utils/error.messages";

const cpfSchema = z.string()
    .regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, HTTP_ERRORS.BAD_REQUEST.VALIDATION.CPF.FORMAT);

const dataSchema = z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, HTTP_ERRORS.BAD_REQUEST.VALIDATION.DATE_FORMAT);

export const patientIdParamSchema = z.object({
    id: z.string().uuid(HTTP_ERRORS.BAD_REQUEST.VALIDATION.UUID)
});

export const createPatientSchema = z.object({
    nome: z.string().min(1, HTTP_ERRORS.BAD_REQUEST.VALIDATION.REQUIRED),
    dataNascimento: dataSchema,
    cpf: cpfSchema.optional(),
    telefone: telefoneSchema, // Já usa msg do utils
    terapeutaId: z.string().uuid(HTTP_ERRORS.BAD_REQUEST.VALIDATION.UUID).optional()
});

export type CreatePatientDTO = z.infer<typeof createPatientSchema>;

export const updatePatientSchema = z.object({
    nome: z.string().min(1, HTTP_ERRORS.BAD_REQUEST.VALIDATION.REQUIRED),
    dataNascimento: dataSchema,
    cpf: cpfSchema,
    telefone: z.string(),
    status: z.enum(['atendimento', 'alta', 'suspenso']),
    terapeutaId: z.string().uuid(HTTP_ERRORS.BAD_REQUEST.VALIDATION.UUID)
}).partial();

export type UpdatePatientDTO = z.infer<typeof updatePatientSchema>;

export const patientListSchema = paginationSchema.extend({
    orderBy: z.enum(['nome', 'created_at']).default('nome'),
    nome: z.string().optional(),
    cpf: z.string().optional(),
    terapeutaId: z.string().uuid(HTTP_ERRORS.BAD_REQUEST.VALIDATION.UUID).optional()
});

export type PatientListDTO = z.infer<typeof patientListSchema>;