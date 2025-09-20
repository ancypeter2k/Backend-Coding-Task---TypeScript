import partService from '../services/partService.ts';
import { Request, Response } from 'express';

class PartController {
    async createPart(req: Request, res: Response): Promise<Response> {
        try {
            const part = await partService.createPart(req.body);
            return res.status(201).json(part);
        } catch (err: any) {
            return res.status(400).json({ message: err.message });
        }
    }

    async addToInventory(req: Request, res: Response): Promise<Response> {
        const { quantity } = req.body;
        const { partId } = req.params;
        try {
            await partService.addToInventory(partId, quantity);
            return res.json({ status: 'SUCCESS' });
        } catch (err: any) {
            return res.status(400).json({ status: 'FAILED', message: err.message });
        }
    }

    async getAllParts(req: Request, res: Response): Promise<Response> {
        const parts = await partService.getAllParts();
        return res.json(parts);
    }

    async updatePart(req: Request, res: Response): Promise<Response> {
        const { partId } = req.params;
        try {
            const updatedPart = await partService.updatePart(partId, req.body);
            return res.status(200).json(updatedPart);
        } catch (err: any) {
            return res.status(400).json({ message: err.message });
        }
    }
}

export default new PartController();
