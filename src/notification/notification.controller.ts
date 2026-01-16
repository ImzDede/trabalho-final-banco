import { Request, Response } from "express";
import { NotificationService } from "./notification.service";

const service = new NotificationService()

export class NotificationController {
    async list(req: Request, res: Response) {
        const params = req.validated.query;
        const userId = req.validated.userId
        const result = await service.listByUser(userId, params);
        return res.status(200).json(result);
    }

    async markRead(req: Request, res: Response) {
        const body = req.validated.body
        const userId = req.validated.userId
        const result = await service.markAsRead(userId, body);
        return res.status(200).json(result);
    }

    async delete(req: Request, res: Response) {
        const body = req.validated.body
        const userId = req.validated.userId
        const result = await service.delete(userId, body);
        return res.status(200).json(result);
    }
}