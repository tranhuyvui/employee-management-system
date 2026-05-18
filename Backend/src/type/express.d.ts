import "express";

declare module "express-serve-static-core" {
    interface Request {
        user?: {
            employeeID: number;
            departmentID: number;
            role: string;
            permissions?: string[];
        };
    }
}