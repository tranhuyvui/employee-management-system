export interface IDepartment{
    DepartmentID: number;
    DepartmentName: string;
    ManagerID: number | null;
    EmployeeCount: number;
    CreatedAt: string;
}