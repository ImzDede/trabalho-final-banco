import { Request, Response } from "express";
import { SessionService } from "./session.services";

const service = new SessionService();

export class SessionController {
    async create(req: Request, res: Response) {
        const result = await service.create(req.userId!, req.validated.body);
        return res.status(201).json(result);
    }

    async list(req: Request, res: Response) {
        const result = await service.list(req.userId!, req.permAdmin || false, req.validated.query);
        return res.status(200).json(result);
    }

    async getById(req: Request, res: Response) {
        const { targetId } = req.validated.params;
        const result = await service.getById(req.userId!, req.permAdmin || false, targetId);
        return res.status(200).json(result);
    }

    async updateStatus(req: Request, res: Response) {
        const { targetId } = req.validated.params;
        const result = await service.updateStatus(req.userId!, req.permAdmin || false, targetId, req.validated.body);
        return res.status(200).json(result);
    }

    async update(req: Request, res: Response) {
        const { targetId } = req.validated.params;
        const result = await service.update(req.userId!, req.permAdmin || false, targetId, req.validated.body);
        return res.status(200).json(result);
    }

    async reschedule(req: Request, res: Response) {
        const { targetId } = req.validated.params;
        const result = await service.reschedule(req.userId!, req.permAdmin || false, targetId, req.validated.body);
        return res.status(200).json(result);
    }

    async delete(req: Request, res: Response) {
        const { targetId } = req.validated.params;
        await service.delete(req.userId!, req.permAdmin || false, targetId);
        return res.status(204).send();
    }
}