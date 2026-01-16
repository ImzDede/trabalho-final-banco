import z from "zod"
import { dateFormateSchema } from "../utils/schemas"
import { HTTP_ERRORS } from "../utils/error.messages"

const horaSchema = z.number(HTTP_ERRORS.BAD_REQUEST.VALIDATION.INTEGER)
    .int(HTTP_ERRORS.BAD_REQUEST.VALIDATION.INTEGER)
    .min(8, HTTP_ERRORS.BAD_REQUEST.SESSION.INVALID_HOUR)
    .max(18, HTTP_ERRORS.BAD_REQUEST.SESSION.INVALID_HOUR);

const diaSchema = dateFormateSchema;

const salaSchema = z.number(HTTP_ERRORS.BAD_REQUEST.VALIDATION.INTEGER)
    .min(1, HTTP_ERRORS.BAD_REQUEST.SESSION.INVALID_ROOM);

const statusSchema = z.enum(
    ['agendada', 'realizada', 'falta', 'cancelada_paciente', 'cancelada_terapeuta'], HTTP_ERRORS.BAD_REQUEST.SESSION.INVALID_STATUS)

export const sessionTargetIdParamSchema = z.object({
    targetId: z.coerce.number(HTTP_ERRORS.BAD_REQUEST.VALIDATION.INTEGER)
})

export const sessionCreateSchema = z.object({
    pacienteId: z.string(HTTP_ERRORS.BAD_REQUEST.VALIDATION.REQUIRED)
        .uuid(HTTP_ERRORS.BAD_REQUEST.VALIDATION.UUID),
    dia: diaSchema,
    hora: horaSchema,
    sala: salaSchema
})

export type SessionCreateDTO = z.infer<typeof sessionCreateSchema>

export const sessionListSchema = z.object({
    start: dateFormateSchema,
    end: dateFormateSchema,
    status: statusSchema.optional(),
    patientTargetId: z.string().uuid(HTTP_ERRORS.BAD_REQUEST.VALIDATION.UUID).optional(),
    userTargetId: z.string().uuid(HTTP_ERRORS.BAD_REQUEST.VALIDATION.UUID).optional()
})

export type SessionListDTO = z.infer<typeof sessionListSchema>

export const sessionUpdateStatusSchema = z.object({
    status: statusSchema
})

export type SessionUpdateStatusDTO = z.infer<typeof sessionUpdateStatusSchema>

export const sessionUpdateSchema = z.object({
    dia: diaSchema,
    hora: horaSchema,
    sala: salaSchema
}).partial()

export type SessionUpdateDTO = z.infer<typeof sessionUpdateSchema>

export const sessionRescheduleSchema = z.object({
    dia: diaSchema,
    hora: horaSchema,
    sala: salaSchema,
    statusCancelamento: z.enum(['falta', 'cancelada_paciente', 'cancelada_terapeuta'], HTTP_ERRORS.BAD_REQUEST.SESSION.INVALID_STATUS),
})

export type SessionRescheduleDTO = z.infer<typeof sessionRescheduleSchema>