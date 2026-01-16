import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from "uuid";
import jwt from 'jsonwebtoken';
import { CreateUserDTO, GetAvailableUsersDTO, LoginUserDTO, UpdateProfileDTO, UpdateUserDTO, UserListDTO } from "./user.schema";
import { UserRepository } from "./user.repository";
import { AppError } from '../utils/AppError';
import { HTTP_ERRORS } from '../utils/error.messages';
import { NotificationService } from '../notification/notification.service';
import { NOTIFICATION_MESSAGE } from '../notification/notification.messages';

const repository = new UserRepository();
const notificationService = new NotificationService();

export class UserService {

    async login(data: LoginUserDTO) {
        const userRow = await repository.findByEmail(data.email);

        if (!userRow) {
            throw new AppError(HTTP_ERRORS.UNAUTHORIZED.CREDENTIALS_INVALID, 401);
        }

        const passwordMatch = await bcrypt.compare(data.senha, userRow.senha_hash);
        if (!passwordMatch) {
            throw new AppError(HTTP_ERRORS.UNAUTHORIZED.CREDENTIALS_INVALID, 401);
        }

        const token = this.generateToken(userRow);

        delete userRow.senha_hash;

        return { userRow, token };
    }

    async create(data: CreateUserDTO) {
        const newId = uuidv4();

        const emailExists = await repository.verifyEmailExist(data.email);
        if (emailExists) throw new AppError(HTTP_ERRORS.CONFLICT.USER.EMAIL_EXISTS, 409);

        const matriculaExists = await repository.verifyRegistrationExist(data.matricula);
        if (matriculaExists) throw new AppError(HTTP_ERRORS.CONFLICT.USER.REGISTRATION_EXISTS, 409);

        const passwordHash = await bcrypt.hash(data.senha, 10);

        const userRow = await repository.create(newId, passwordHash, data);

        await notificationService.notifyAdmins(
            NOTIFICATION_MESSAGE.ADMIN.NEW_USER({
                userId: userRow.id,
                userName: userRow.nome
            })
        );

        return { userRow };
    }

    async listAll(params: UserListDTO) {
        const { page, limit, orderBy, direction, nome } = params;
        const offset = (page - 1) * limit;

        const { userRows, total } = await repository.list({
            limit,
            offset,
            orderBy,
            direction,
            nome
        });

        const totalPages = Math.ceil(total / limit);

        return {
            userRows,
            totalItems: total,
            totalPages,
            currentPage: page,
            itemsPerPage: limit,
            sortBy: orderBy,
            sortDirection: direction,
            filterName: nome
        };
    }

    async getProfile(userId: string) {
        const userRow = await repository.findById(userId);
        if (!userRow) throw new AppError(HTTP_ERRORS.NOT_FOUND.USER, 404);

        delete userRow.senha_hash;
        return { userRow };
    }

    async getById(targetId: string) {
        const userRow = await repository.findById(targetId);
        if (!userRow) throw new AppError(HTTP_ERRORS.NOT_FOUND.USER, 404);

        delete userRow.senha_hash;
        return { userRow };
    }

    async updateProfile(userId: string, data: UpdateProfileDTO) {
        if (data.email) {
            const emailExists = await repository.verifyEmailExist(data.email, userId);
            if (emailExists) throw new AppError(HTTP_ERRORS.CONFLICT.USER.EMAIL_EXISTS, 409);
        }

        let senhaHash = undefined;
        if (data.senha) {
            senhaHash = await bcrypt.hash(data.senha, 10);
        }

        const userRow = await repository.updateProfile(userId, {
            ...data,
            senhaHash
        });

        if (!userRow) throw new AppError(HTTP_ERRORS.NOT_FOUND.USER, 404);

        return { userRow };
    }

    async update(targetId: string, data: UpdateUserDTO) {
        if (data.matricula) {
            const matriculaExists = await repository.verifyRegistrationExist(data.matricula, targetId);
            if (matriculaExists) throw new AppError(HTTP_ERRORS.CONFLICT.USER.REGISTRATION_EXISTS, 409);
        }

        if (data.email) {
            const emailExists = await repository.verifyEmailExist(data.email, targetId);
            if (emailExists) throw new AppError(HTTP_ERRORS.CONFLICT.USER.EMAIL_EXISTS, 409);
        }

        let senhaHash = undefined;
        if (data.senha) {
            senhaHash = await bcrypt.hash(data.senha, 10);
        }

        const userRow = await repository.update(targetId, {
            ...data,
            senhaHash
        });

        if (!userRow) throw new AppError(HTTP_ERRORS.NOT_FOUND.USER, 404);

        return { userRow };
    }

    async getAvailable(params: GetAvailableUsersDTO) {
        const { diaSemana, horaInicio, horaFim } = params;

        const userRows = await repository.findAvailableUsers({ diaSemana, horaInicio, horaFim });

        for (const userRow of userRows) {
            userRow.lista_disponibilidades = userRow.lista_disponibilidades.map(
                (availability: any) => {
                    return {
                        diaSemana: availability.diaSemana,
                        horaInicio: Math.max(availability.horaInicio, horaInicio),
                        horaFim: Math.min(availability.horaFim, horaFim)
                    };
                }
            );
        }

        return {
            userRows,
            count: userRows.length
        };
    }

    private generateToken(userDb: any) {
        const secret = process.env.JWT_SECRET;
        if (!secret) throw new AppError(HTTP_ERRORS.INTERNAL.JWT_SECRET_MISSING, 500);

        return jwt.sign(
            {
                id: userDb.id,
                email: userDb.email,
                permAdmin: userDb.perm_admin
            },
            secret,
            { expiresIn: '7d' }
        );
    }
}