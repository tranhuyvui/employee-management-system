import express from 'express';
import { connectDB } from './src/config/db';
import { errorHandler } from './src/middleware/errorHandler';
import authRouter from './src/router/auth';
import cors from 'cors'
import employeeRouter from './src/router/employee'
import { connectRedis } from './src/config/redis';
import departmentRouter from './src/router/department';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

connectDB();
connectRedis();


app.use('/api/auth', authRouter);

app.use('/api/employees', employeeRouter);
app.use('/api/departments', departmentRouter);

app.use(errorHandler);
const server = app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});