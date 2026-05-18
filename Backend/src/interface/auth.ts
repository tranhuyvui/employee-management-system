export interface TokenPayload {
    employeeId: number
    departmentId: number
    role: string
    permissions?: string[]
}