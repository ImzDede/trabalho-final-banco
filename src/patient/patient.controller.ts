import { Request, Response } from "express";
import { PatientService } from "./patient.service";

const service = new PatientService();

export class PatientController {
    async create(req: Request, res: Response) {
        const result = await service.create(req.userId!, req.permAdmin || false, req.validated.body);
        return res.status(201).json(result);
    }

    async list(req: Request, res: Response) {
        const result = await service.list(req.userId!, req.permAdmin || false, req.validated.query);
        return res.status(200).json(result);
    }

    async getById(req: Request, res: Response) {
        const result = await service.getById(req.userId!, req.permAdmin || false, req.params.id);
        return res.status(200).json(result);
    }

    async update(req: Request, res: Response) {
        const result = await service.update(req.userId!, req.permAdmin || false, req.params.id, req.validated.body);
        return res.status(200).json(result);
    }

    async delete(req: Request, res: Response) {
        await service.delete(req.userId!, req.permAdmin || false, req.params.id);
        return res.status(204).send();
    }
}