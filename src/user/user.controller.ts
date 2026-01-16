import { Request, Response } from "express";
import { UserService } from "./user.service";

const userService = new UserService();

export class UserController {
    async create(req: Request, res: Response) {
        const result = await userService.create(req.validated.body)
        res.status(201).json(result)
    }

    async login(req: Request, res: Response) {
        const result = await userService.login(req.validated.body)
        res.status(200).json(result);
    }

    async update(req: Request, res: Response) {
        const result = await userService.update(req.validated.params.targetId, req.validated.body)
        return res.status(200).json(result);
    }

    async updateProfile(req: Request, res: Response) {
        const result = await userService.updateProfile(req.validated.userId, req.validated.body)
        return res.status(200).json(result);
    }

    async get(req: Request, res: Response) {
        const params = req.validated.query;
        const result = await userService.listAll(params);
        return res.status(200).json(result);
    }

    async getProfile(req: Request, res: Response) {
        const result = await userService.getProfile(req.validated.userId);
        return res.status(200).json(result);
    }

    async getById(req: Request, res: Response) {
        const result = await userService.getById(req.validated.params.targetId);
        return res.status(200).json(result);
    }

    async getAvailable(req: Request, res: Response) {
        const params = req.validated.query;
        const result = await userService.getAvailable(params);
        return res.status(200).json(result);
    }
}