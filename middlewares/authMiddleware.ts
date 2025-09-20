import jwt from 'jsonwebtoken';
import User from '../models/User.ts';
import dotenv from 'dotenv';
import { Request, Response, NextFunction } from 'express';

declare global {
    namespace Express {
        interface Request {
            user?: User;
        }
    }
}

dotenv.config();

const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const token = authHeader.split(' ')[1];
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not defined');
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET) as { id: string; role: string };
        const user = await User.findByPk(decoded.id);
        if (!user) throw new Error('User not found');
        req.user = user;
        next();
    } catch (err: any) {
        console.error('Auth Middleware Error:', err.message);
        return res.status(401).json({ message: 'Invalid token' });
    }
};

export default authMiddleware;
