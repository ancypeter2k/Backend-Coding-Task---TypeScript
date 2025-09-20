import { Request, Response, NextFunction } from 'express';
import User from '../models/User.ts';

declare global {
    namespace Express {
        interface Request {
            user?: User;
        }
    }
}

const roleMiddleware = (roles: Array<'CREATOR' | 'VIEWER'>) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Forbidden' });
        }
        next();
    };
};

export default roleMiddleware;
