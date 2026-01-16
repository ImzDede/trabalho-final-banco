import * as express from 'express';

declare global {
    namespace Express {
        interface Request {
            userId?: string;
            permAdmin?: boolean;
            isFirstAcess: boolean;
            validated: any;
        }
    }
}