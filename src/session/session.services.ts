import { AppError } from "../utils/AppError";
import { HTTP_ERRORS } from "../utils/error.messages";
import { NOTIFICATION_MESSAGE } from "../notification/notification.messages";
import { NotificationService } from "../notification/notification.service";
import { PatientRepository } from "../patient/patient.repository";
import { UserRepository } from "../user/user.repository";
import { SessionRepository } from "./session.repository";
import { SessionCreateDTO, SessionListDTO, SessionRescheduleDTO, SessionUpdateDTO, SessionUpdateStatusDTO } from "./session.schema";

const repository = new SessionRepository();
const notificationService = new NotificationService();
const patientRepository = new PatientRepository();
const userRepository = new UserRepository();

export class SessionService {
    
    async create(userId: string, data: SessionCreateDTO) {
        const therapistId = await patientRepository.getTherapistId(data.pacienteId);
        if (!therapistId) throw new AppError(HTTP_ERRORS.NOT_FOUND.PATIENT, 404);

        if (therapistId !== userId) {
            throw new AppError(HTTP_ERRORS.FORBIDDEN.SESSION.SCHEDULE_NOT_YOURS, 403);
        }

        const conflictRoom = await repository.verifyConflictRoom(data);
        if (conflictRoom) throw new AppError(HTTP_ERRORS.CONFLICT.SESSION.ROOM_OCCUPIED, 409);

        const conflictHour = await repository.verifyConflictHour(userId, data);
        if (conflictHour) throw new AppError(HTTP_ERRORS.CONFLICT.SESSION.THERAPIST_BUSY, 409);

        const session = await repository.create(userId, data);

        const patientName = await patientRepository.getName(data.pacienteId);
        const therapistName = await userRepository.getName(userId);

        if (patientName && therapistName) {
            await notificationService.notifyAdmins(NOTIFICATION_MESSAGE.ADMIN.NEW_SESSION({ 
                userName: therapistName, userId, patientName, patientId: data.pacienteId, 
                sessionId: session.id, day: session.dia, hour: session.hora, room: session.sala 
            }));
        }

        return { session, patientName };
    }

    async list(userId: string, isAdmin: boolean, data: SessionListDTO) {
        let filterUserId = isAdmin ? data.userTargetId : userId;
        let filterPatientId = data.patientTargetId;

        if (!isAdmin && filterPatientId) {
            const therapistId = await patientRepository.getTherapistId(filterPatientId);
            if (therapistId !== userId) {
                throw new AppError(HTTP_ERRORS.FORBIDDEN.SESSION.HISTORY_NOT_YOURS, 403);
            }
        }

        const sessions = await repository.list({
            start: data.start,
            end: data.end,
            status: data.status,
            filterPatientId,
            filterUserId
        });

        return { sessions, total: sessions.length };
    }

    async getById(userId: string, isAdmin: boolean, sessionId: number) {
        const session = await repository.getById(sessionId);
        if (!session) throw new AppError(HTTP_ERRORS.NOT_FOUND.SESSION, 404);

        if (!isAdmin && session.usuarioId !== userId) {
            throw new AppError(HTTP_ERRORS.FORBIDDEN.DEFAULT, 403);
        }

        return session;
    }

    async updateStatus(userId: string, isAdmin: boolean, sessionId: number, data: SessionUpdateStatusDTO) {
        const therapistId = await repository.getTherapistId(sessionId);
        if (!therapistId) throw new AppError(HTTP_ERRORS.NOT_FOUND.SESSION, 404);

        if (!isAdmin && therapistId !== userId) {
            throw new AppError(HTTP_ERRORS.FORBIDDEN.SESSION.MANAGE_NOT_YOURS, 403);
        }

        const session = await repository.updateStatus(sessionId, data.status);
        return session;
    }

    async update(userId: string, isAdmin: boolean, sessionId: number, data: SessionUpdateDTO) {
        const therapistId = await repository.getTherapistId(sessionId);
        if (!therapistId) throw new AppError(HTTP_ERRORS.NOT_FOUND.SESSION, 404);

        if (!isAdmin && therapistId !== userId) {
            throw new AppError(HTTP_ERRORS.FORBIDDEN.SESSION.MANAGE_NOT_YOURS, 403);
        }

        if (data.dia || data.hora || data.sala) {
            const current = await repository.getById(sessionId);
            
            const checkData = {
                dia: data.dia ?? current.dia,
                hora: data.hora ?? current.hora,
                sala: data.sala ?? current.sala
            };

            const conflictRoom = await repository.verifyConflictRoom(checkData, sessionId);
            if (conflictRoom) throw new AppError(HTTP_ERRORS.CONFLICT.SESSION.ROOM_OCCUPIED, 409);

            const conflictHour = await repository.verifyConflictHour(therapistId, checkData, sessionId);
            if (conflictHour) throw new AppError(HTTP_ERRORS.CONFLICT.SESSION.THERAPIST_BUSY, 409);
        }

        const session = await repository.update(sessionId, data);
        return session;
    }

    async reschedule(userId: string, isAdmin: boolean, sessionId: number, data: SessionRescheduleDTO) {
        const oldSession = await repository.getById(sessionId);
        if (!oldSession) throw new AppError(HTTP_ERRORS.NOT_FOUND.SESSION, 404);

        const therapistId = oldSession.usuarioId;

        if (!isAdmin && therapistId !== userId) {
            throw new AppError(HTTP_ERRORS.FORBIDDEN.SESSION.MANAGE_NOT_YOURS, 403);
        }

        const conflictRoom = await repository.verifyConflictRoom({ dia: data.dia, hora: data.hora, sala: data.sala });
        if (conflictRoom) throw new AppError(HTTP_ERRORS.CONFLICT.SESSION.RESCHEDULE_ROOM, 409);

        const conflictHour = await repository.verifyConflictHour(therapistId, { dia: data.dia, hora: data.hora });
        if (conflictHour) throw new AppError(HTTP_ERRORS.CONFLICT.SESSION.RESCHEDULE_THERAPIST, 409);

        await repository.updateStatus(sessionId, data.statusCancelamento);

        const newSession = await repository.create(therapistId, {
            pacienteId: await this.getPatientIdFromSession(sessionId),
            dia: data.dia,
            hora: data.hora,
            sala: data.sala
        });

        return { oldSessionId: sessionId, newSession };
    }

    private async getPatientIdFromSession(sessionId: number): Promise<string> {
        const result = await repository.getById(sessionId);
        return result.patientId;
    }

    async delete(userId: string, isAdmin: boolean, sessionId: number) {
        const therapistId = await repository.getTherapistId(sessionId);
        if (!therapistId) throw new AppError(HTTP_ERRORS.NOT_FOUND.SESSION, 404);

        if (!isAdmin && therapistId !== userId) {
            throw new AppError(HTTP_ERRORS.FORBIDDEN.SESSION.MANAGE_NOT_YOURS, 403);
        }

        await repository.delete(sessionId);
    }
}