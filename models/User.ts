import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/db.ts';
import bcrypt from 'bcryptjs';

interface UserAttributes {
    id: string;
    username: string;
    password?: string;
    role: 'CREATOR' | 'VIEWER';
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id'> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
    public id!: string;
    public username!: string;
    public password!: string;
    public role!: 'CREATOR' | 'VIEWER';

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;

    async validatePassword(password: string): Promise<boolean> {
        return bcrypt.compare(password, this.password);
    }
}

User.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        username: { type: DataTypes.STRING, unique: true, allowNull: false },
        password: { type: DataTypes.STRING, allowNull: false },
        role: { type: DataTypes.ENUM('CREATOR', 'VIEWER'), allowNull: false },
    },
    {
        sequelize,
        modelName: 'User',
        timestamps: true,
        hooks: {
            beforeCreate: async (user: User) => {
                if (user.password) {
                    user.password = await bcrypt.hash(user.password, 10);
                }
            },
        },
    }
);

export default User;
