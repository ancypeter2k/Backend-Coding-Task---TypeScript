import express from 'express';
import sequelize from './config/db.ts';
import dotenv from 'dotenv';
dotenv.config();

import * as authRoutesModule from './routes/authRoutes.ts';
import * as partRoutesModule from './routes/partRoutes.ts';

const app = express();

app.use(express.json());

app.use('/api/auth', authRoutesModule.default);
app.use('/api/part', partRoutesModule.default);

const PORT = process.env.PORT || 5000;

sequelize.sync({ alter: true }).then(() => {
    console.log('Database connected');
    app.listen(PORT, () => console.log(`Server running on port: http://localhost:${PORT}`));
});
