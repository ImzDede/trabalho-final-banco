import { Request, Response } from "express";
import { AvailabilityService } from "./availability.service";

const availabilityService = new AvailabilityService();

export class AvailabilityController {
    async save(req: Request, res: Response) {
        const userId = req.userId as string
        const result = await availabilityService.save(userId, req.body)
        return res.status(200).json(result)
    }

    async get(req: Request, res: Response) {
        const userId = req.userId as string
        const result = await availabilityService.getByUser(userId);
        return res.status(200).json(result);
    }

}