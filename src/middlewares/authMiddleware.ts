import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError";
import { HTTP_ERRORS } from "../utils/error.messages";

interface TokenPayload {
    id: string;
    email: string;
    permAdmin: boolean;
    iat: number;
    exp: number;
}

export function authMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const { authorization } = req.headers;

    if (!authorization) {
        throw new AppError(HTTP_ERRORS.UNAUTHORIZED.TOKEN_MISSING, 401);
    }

    const [, token] = authorization.split(" ");

    if (!token) {
        throw new AppError(HTTP_ERRORS.UNAUTHORIZED.TOKEN_MISSING, 401);
    }

    try {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new AppError(HTTP_ERRORS.INTERNAL.JWT_SECRET_MISSING, 500);
        }

        const decoded = jwt.verify(token, secret) as TokenPayload;

        req.userId = decoded.id;
        
        req.permAdmin = decoded.permAdmin;

        return next();
    } catch (error) {
        throw new AppError(HTTP_ERRORS.UNAUTHORIZED.TOKEN_INVALID, 401);
    }
}

export function checkAdmin(req: Request, res: Response, next: NextFunction) {
    if (!req.permAdmin) {
         return res.status(403).json({ 
             error: HTTP_ERRORS.FORBIDDEN.ADMIN_ONLY 
         });
    }

    return next();
}