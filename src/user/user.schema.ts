import { z } from 'zod'
import { diaSchema, horaFimSchema, horaInicioSchema, validateHoursSchema } from '../availability/availability.schema';
import { paginationSchema, telefoneSchema } from '../utils/schemas';
import { HTTP_ERRORS } from '../utils/error.messages';

export const UserTargetIdParamSchema = z.object({
    targetId: z.string().uuid(HTTP_ERRORS.BAD_REQUEST.VALIDATION.UUID)
});

export const userIdSchema = z.string().uuid(HTTP_ERRORS.BAD_REQUEST.VALIDATION.UUID);

export const userListSchema = paginationSchema.extend({
    orderBy: z.enum(['nome', 'created_at']).default('nome'),
    nome: z.string().optional()
});

export type UserListDTO = z.infer<typeof userListSchema>;

const emailSchema = z.string().email(HTTP_ERRORS.BAD_REQUEST.USER.EMAIL)
const nomeSchema = z.string().min(1, HTTP_ERRORS.BAD_REQUEST.USER.NAME);
const senhaCreateSchema = z.string().min(8, HTTP_ERRORS.BAD_REQUEST.USER.PASSWORD.SHORT)
    .regex(/[A-Z]/, HTTP_ERRORS.BAD_REQUEST.USER.PASSWORD.UPPERCASE)
    .regex(/[a-z]/, HTTP_ERRORS.BAD_REQUEST.USER.PASSWORD.LOWERCASE)
    .regex(/[0-9]/, HTTP_ERRORS.BAD_REQUEST.USER.PASSWORD.NUMBER)
    .regex(/[^A-Za-z0-9]/, HTTP_ERRORS.BAD_REQUEST.USER.PASSWORD.SPECIAL);
const matriculaSchema = z.string().length(7, HTTP_ERRORS.BAD_REQUEST.USER.REGISTRATION.LENGTH).regex(/^[0-9]+$/, HTTP_ERRORS.BAD_REQUEST.USER.REGISTRATION.NUMBER)

export const createUserSchema = z.object({
    nome: nomeSchema,
    email: emailSchema,
    senha: senhaCreateSchema,
    matricula: matriculaSchema,
    telefone: telefoneSchema.optional(),
    permAdmin: z.boolean().default(false)
});

export type CreateUserDTO = z.infer<typeof createUserSchema>

export const loginUserSchema = z.object({
    email: emailSchema,
    senha: z.string().min(1, HTTP_ERRORS.BAD_REQUEST.VALIDATION.REQUIRED)
});

export type LoginUserDTO = z.infer<typeof loginUserSchema>

export const updateProfileSchema = z.object({
    nome: nomeSchema,
    email: emailSchema,
    telefone: telefoneSchema,
    senha: senhaCreateSchema,
}).partial()

export type UpdateProfileDTO = z.infer<typeof updateProfileSchema>

export const updateUserSchema = z.object({
    nome: nomeSchema,
    email: emailSchema,
    telefone: telefoneSchema,
    senha: senhaCreateSchema,
    matricula: matriculaSchema,
    permAdmin: z.boolean()
}).partial()

export type UpdateUserDTO = z.infer<typeof updateUserSchema>

export const getAvailableUsersSchema = z.object({
    diaSemana: diaSchema,
    horaInicio: horaInicioSchema,
    horaFim: horaFimSchema
}).refine(validateHoursSchema.check, validateHoursSchema.error);

export type GetAvailableUsersDTO = z.infer<typeof getAvailableUsersSchema>;