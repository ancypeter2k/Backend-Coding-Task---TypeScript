import Part, { PartCreationAttributes, SubPart } from '../models/Part.ts';
import sequelize from '../config/db.ts';
import { Transaction } from 'sequelize';

class PartService {
    async createPart(data: PartCreationAttributes): Promise<Part> {
        const { name, type, parts } = data;

        if (typeof name !== 'string' || name.trim() === '') {
            throw new Error('Part name is required.');
        }

        const partId = name.toLowerCase().replace(/\s/g, '-') + '-' + Date.now();

        if (type === 'ASSEMBLED') {
            if (!parts) {
                throw new Error('Assembled parts must have sub-parts defined.');
            }
            const initialVisited = new Set<string>();
            initialVisited.add(partId); // Add the actual part ID being created to the visited set

            await this.checkCircularDependency(parts, partId, initialVisited);
        }

        const part = await Part.create({
            id: partId,
            name,
            type,
            quantity: data.quantity || 0, // Ensure quantity is initialized
            parts: type === 'ASSEMBLED' ? parts : undefined,
        });

        return part;
    }

    async checkCircularDependency(subParts: SubPart[], parentName: string, visited: Set<string> = new Set()): Promise<void> {
        for (const sub of subParts) {
            if (visited.has(sub.id)) {
                throw new Error(`Circular dependency detected: ${sub.id} is a sub-part of itself or an ancestor.`);
            }
            visited.add(sub.id);
            const part = await Part.findByPk(sub.id);
            if (part && part.type === 'ASSEMBLED' && part.parts) {
                await this.checkCircularDependency(part.parts, parentName, visited);
            }
            visited.delete(sub.id);
        }
    }

    async addToInventory(partId: string, quantity: number): Promise<void> {
        if (quantity <= 0) {
            throw new Error('Quantity must be positive.');
        }

        return sequelize.transaction(async (t: Transaction) => {
            const part = await Part.findByPk(partId, { transaction: t });
            if (!part) {
                throw new Error('Part not found');
            }

            if (part.type === 'RAW') {
                part.quantity += quantity;
                await part.save({ transaction: t });
            } else {
                // Check all sub-parts
                if (!part.parts) {
                    throw new Error('Assembled part has no sub-parts defined.');
                }
                await this.checkAndDeductSubParts(part, quantity, t);
                part.quantity += quantity;
                await part.save({ transaction: t });
            }
        });
    }

    private async checkAndDeductSubParts(part: Part, multiplier: number, transaction: Transaction): Promise<void> {
        if (!part.parts) {
            return; // No sub-parts to process
        }

        // First pass: check if enough sub-parts are available
        for (const sub of part.parts) {
            const subPart = await Part.findByPk(sub.id, { transaction });
            if (!subPart) {
                throw new Error(`Sub-part not found: ${sub.id}`);
            }
            if (subPart.quantity < sub.quantity * multiplier) {
                throw new Error(`Insufficient quantity for sub-part ${sub.id}: Required ${sub.quantity * multiplier}, Available ${subPart.quantity}`);
            }
        }

        // Second pass: deduct sub-parts and recursively check/deduct for assembled sub-parts
        for (const sub of part.parts) {
            const subPart = await Part.findByPk(sub.id, { transaction });
            if (!subPart) {
                // This case should ideally be caught by the first pass, but for type safety and robustness
                throw new Error(`Sub-part not found during deduction: ${sub.id}`);
            }

            if (subPart.type === 'ASSEMBLED') {
                // Recursively check and deduct for sub-assemblies
                await this.checkAndDeductSubParts(subPart, sub.quantity * multiplier, transaction);
            } else {
                // Deduct for RAW parts
                subPart.quantity -= sub.quantity * multiplier;
                await subPart.save({ transaction });
            }
        }
    }

    async getAllParts(): Promise<Part[]> {
        return Part.findAll();
    }

    async updatePart(partId: string, data: Partial<PartCreationAttributes>): Promise<Part> {
        return sequelize.transaction(async (t: Transaction) => {
            const part = await Part.findByPk(partId, { transaction: t });
            if (!part) {
                throw new Error('Part not found');
            }

            // Update basic properties
            if (data.name !== undefined) part.name = data.name;
            if (data.quantity !== undefined) part.quantity = data.quantity;

            // Handle type change or parts update for ASSEMBLED parts
            if (data.type && data.type !== part.type) {
                part.type = data.type;
                if (data.type === 'RAW') {
                    part.parts = undefined;
                } else { // new type is ASSEMBLED
                    if (!data.parts) {
                        throw new Error('Assembled parts must have sub-parts defined when changing type to ASSEMBLED.');
                    }
                    part.parts = data.parts;
                }
            } else if (part.type === 'ASSEMBLED' && data.parts !== undefined) {
                // Only update parts array if type is already ASSEMBLED and new parts are provided
                part.parts = data.parts;
            }

            // Re-run circular dependency check if it's an ASSEMBLED part and parts were updated
            if (part.type === 'ASSEMBLED' && part.parts) {
                const initialVisited = new Set<string>();
                initialVisited.add(part.id); // Add the part being updated to the visited set
                await this.checkCircularDependency(part.parts, part.id, initialVisited);
            } else if (part.type === 'ASSEMBLED' && !part.parts) {
                 // If type is ASSEMBLED but parts became undefined/null, it's an invalid state.
                throw new Error('Assembled part must have sub-parts defined.');
            }

            await part.save({ transaction: t });
            return part;
        });
    }
}

export default new PartService();
