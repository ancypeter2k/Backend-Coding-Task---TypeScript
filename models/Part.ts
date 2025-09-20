import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/db.ts';

export interface SubPart {
    id: string;
    quantity: number;
}

export interface PartAttributes {
    id: string;
    name: string;
    type: 'RAW' | 'ASSEMBLED';
    quantity: number;
    parts?: SubPart[]; // Optional for RAW parts, required for ASSEMBLED
}

export interface PartCreationAttributes extends Optional<PartAttributes, 'id' | 'quantity'> {}

class Part extends Model<PartAttributes, PartCreationAttributes> implements PartAttributes {
    public id!: string;
    public name!: string;
    public type!: 'RAW' | 'ASSEMBLED';
    public quantity!: number;
    public parts?: SubPart[];

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Part.init(
    {
        id: {
            type: DataTypes.STRING,
            primaryKey: true,
        },
        name: { type: DataTypes.STRING, allowNull: false },
        type: { type: DataTypes.ENUM('RAW', 'ASSEMBLED'), allowNull: false },
        quantity: { type: DataTypes.INTEGER, defaultValue: 0 },
        parts: { type: DataTypes.JSONB, allowNull: true },
    },
    { sequelize, modelName: 'Part', timestamps: true }
);

export default Part;
