import User from '../models/User.ts';
import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import dotenv from 'dotenv';
import { Request, Response } from 'express';
dotenv.config();

class AuthController {
    async register(req: Request, res: Response): Promise<Response> {
        const { username, password, role } = req.body;
        try {
            const user = await User.create({ username, password, role });
            return res.status(201).json({ id: user.id, username: user.username, role: user.role });
        } catch (err: any) {
            return res.status(400).json({ message: err.message });
        }
    }

    async login(req: Request, res: Response): Promise<Response> {
        const { username, password } = req.body;
        const user = await User.findOne({ where: { username } });
        if (!user || !(await user.validatePassword(password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        if (!process.env.JWT_SECRET || !process.env.JWT_EXPIRES_IN) {
            throw new Error('JWT_SECRET or JWT_EXPIRES_IN is not defined');
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET as Secret,
            {
                expiresIn: process.env.JWT_EXPIRES_IN,
            } as SignOptions
        );

        return res.json({ token });
    }
}

export default new AuthController();
