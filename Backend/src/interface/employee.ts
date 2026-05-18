export interface IUpdateEmployeeForHR {
    EmployeeID: number;
    FullName: string;
    BirthDate: string | null;
    Phone: string | null;
    AvatarUrl: string | null;
    Salary: string;
    TaxCode: string;
    DepartmentID: number;
    RoleID: number;
    Status: "Active" | "Inactive";
    Email: string;
    RequirePasswordChange: boolean;
}
export interface IEmployeeProfile {
    EmployeeID: number;
    FullName: string;
    Email: string;
    Phone: string;
    BirthDate: string;
    Salary: string;
    TaxCode: string;
    Role: string;
    Status: string;
    CreatedAt: string;
}
export interface IEmployeeBasicInfo {
    EmployeeID: number;
    DepartmentID: number;
    FullName: string;
    AvatarUrl?: string | null;
    Email: string;
    Phone: string;
    BirthDate: string;
    DepartmentName: string;
    RoleName: string;
    Status: string;
    CreatedAt: string;
}
export interface IEmployeeListInfo {
    EmployeeID: number;
    FullName: string;
    DepartmentID: number;
    Salary: string;
    TaxCode: string;
    Email: string;
    Phone: string;
    BirthDate: string;
    AvatarUrl: string | null; 
    Status: string;
}
export interface IEmployeeDetail {
    EmployeeID: number;
    FullName: string;
    BirthDate: string;
    Phone: string;
    AvatarUrl: string | null;
    Salary: string;
    TaxCode: string;
    DepartmentID: number;
    DepartmentName: string;
    RoleID: number;
    RoleName: string;
    Status: "Active" | "Inactive";
    Email: string;
    RequirePasswordChange: boolean;
    CreatedAt: string;
    UpdatedAt: string | null;
}
export interface IEmployeeSalary {
    EmployeeID: number;
    DepartmentID: number;
    Salary: string;
    TaxCode: string;
}
