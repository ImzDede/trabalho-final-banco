import { v4 as uuidv4 } from "uuid";
import { CreatePatientDTO, PatientListDTO, UpdatePatientDTO } from "./patient.schema";
import { PatientRepository } from "./patient.repository";
import { UserRepository } from "../user/user.repository";
import { NotificationService } from "../notification/notification.service";
import { NOTIFICATION_MESSAGE } from "../notification/notification.messages";
import { AppError } from "../utils/AppError";
import { HTTP_ERRORS } from "../utils/error.messages";

const repository = new PatientRepository();
const userRepository = new UserRepository();
const notificationService = new NotificationService();

export class PatientService {
    async create(creatorUserId: string, isAdmin: boolean, data: CreatePatientDTO) {
        let terapeutaId = creatorUserId; 

        if (isAdmin && data.terapeutaId) {
            terapeutaId = data.terapeutaId;
            const terapeuta = await userRepository.findById(terapeutaId);
            if (!terapeuta) throw new AppError(HTTP_ERRORS.NOT_FOUND.THERAPIST, 404);
        }

        if (data.cpf) {
            const cpfExists = await repository.verifyCpfExists(data.cpf);
            if (cpfExists) throw new AppError(HTTP_ERRORS.CONFLICT.PATIENT.CPF_EXISTS, 409);
        }

        const newId = uuidv4();

        const patientRow = await repository.create(newId, {
            ...data,
            terapeutaId
        });

        const creatorUser = await userRepository.findById(creatorUserId);
        const terapeutaUser = await userRepository.findById(terapeutaId);

        if (creatorUserId !== terapeutaId) {
            await notificationService.notifyUser(
                terapeutaId,
                NOTIFICATION_MESSAGE.USER.NEW_PATIENT({
                    patientName: patientRow.nome,
                    patientId: patientRow.id
                })
            );
        } else {
            await notificationService.notifyAdmins(
                NOTIFICATION_MESSAGE.ADMIN.NEW_PATIENT({
                    patientName: patientRow.nome,
                    patientId: patientRow.id,
                    userName: creatorUser.nome,
                    userId: creatorUser.id,
                    therapistName: terapeutaUser.nome,
                    therapistId: terapeutaUser.id
                })
            );
        }

        return { patientRow };
    }

    async list(userId: string, isAdmin: boolean, params: PatientListDTO) {
        const { page, limit, orderBy, nome, cpf } = params;
        const offset = (page - 1) * limit;

        const filterTerapeutaId = isAdmin ? params.terapeutaId : userId;

        const { patientRows, total } = await repository.list({
            limit,
            offset,
            orderBy: orderBy || 'nome',
            direction: 'ASC',
            nome,
            cpf,
            terapeutaId: filterTerapeutaId
        });

        const totalPages = Math.ceil(total / limit);

        return {
            patientRows,
            totalItems: total,
            totalPages,
            currentPage: page,
            itemsPerPage: limit
        };
    }

    async getById(userId: string, isAdmin: boolean, patientId: string) {
        const patient = await repository.findById(patientId);
        if (!patient) throw new AppError(HTTP_ERRORS.NOT_FOUND.PATIENT, 404);

        if (!isAdmin && patient.terapeuta_id !== userId) {
            throw new AppError(HTTP_ERRORS.FORBIDDEN.PATIENT.NOT_YOURS, 403);
        }

        return { patient };
    }

    async update(userId: string, isAdmin: boolean, patientId: string, data: UpdatePatientDTO) {
        const currentPatient = await repository.findById(patientId);
        if (!currentPatient) throw new AppError(HTTP_ERRORS.NOT_FOUND.PATIENT, 404);

        if (!isAdmin && currentPatient.terapeuta_id !== userId) {
            throw new AppError(HTTP_ERRORS.FORBIDDEN.PATIENT.NOT_YOURS, 403);
        }

        if (data.terapeutaId && !isAdmin) {
             throw new AppError(HTTP_ERRORS.FORBIDDEN.PATIENT.TRANSFER, 403);
        }

        if (data.cpf) {
            const cpfExists = await repository.verifyCpfExists(data.cpf, patientId);
            if (cpfExists) throw new AppError(HTTP_ERRORS.CONFLICT.PATIENT.CPF_EXISTS, 409);
        }

        const patientRow = await repository.update(patientId, data);
        return { patientRow };
    }

    async delete(userId: string, isAdmin: boolean, patientId: string) {
        const currentPatient = await repository.findById(patientId);
        if (!currentPatient) throw new AppError(HTTP_ERRORS.NOT_FOUND.PATIENT, 404);

        if (!isAdmin && currentPatient.terapeuta_id !== userId) {
            throw new AppError(HTTP_ERRORS.FORBIDDEN.PATIENT.DELETE, 403);
        }

        await repository.delete(patientId);
        return;
    }
}