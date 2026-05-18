import { body, param } from 'express-validator';

export const createEmployeeValidator = [
    body('FullName')
        .notEmpty().withMessage('Họ tên không được để trống'),

    body('BirthDate')
        .optional()
        .isDate().withMessage('Ngày sinh không hợp lệ'),

    body('Phone')
        .optional()
        .isLength({ min: 9, max: 15 }).withMessage('Số điện thoại không hợp lệ'),

    body('TaxCode')
        .notEmpty().withMessage('Mã số thuế không được để trống'),

    body('Salary')
        .notEmpty().withMessage('Lương không được để trống')
        .isNumeric().withMessage('Lương phải là số'),

    body('DepartmentID')
        .notEmpty().withMessage('Thiếu phòng ban')
        .isInt().withMessage('DepartmentID phải là số'),

    body('RoleID')
        .notEmpty().withMessage('Thiếu role')
        .isInt().withMessage('RoleID phải là số')
];
export const updateEmployeeValidator = [
    param('EmployeeID')
        .notEmpty().withMessage('Thiếu EmployeeID')
        .isInt().withMessage('EmployeeID phải là số'),
    body('FullName')
        .optional()
        .notEmpty().withMessage('Họ tên không được để trống'),

    body('BirthDate')
        .optional()
        .isDate().withMessage('Ngày sinh không hợp lệ'),

    body('Phone')
        .optional()
        .isLength({ min: 9, max: 15 }).withMessage('Số điện thoại không hợp lệ'),

    body('TaxCode')
        .optional()
        .notEmpty().withMessage('Mã số thuế không được để trống'),

    body('Salary')
        .optional()
        .notEmpty().withMessage('Lương không được để trống')
        .isNumeric().withMessage('Lương phải là số'),

    body('DepartmentID')
        .optional()
        .notEmpty().withMessage('Thiếu phòng ban')
        .isInt().withMessage('DepartmentID phải là số'),

    body('RoleID')
        .optional()
        .notEmpty().withMessage('Thiếu role')
        .isInt().withMessage('RoleID phải là số')
]