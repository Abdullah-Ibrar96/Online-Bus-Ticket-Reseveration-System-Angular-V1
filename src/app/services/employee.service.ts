import { Injectable, signal } from '@angular/core';
import { MOCK_EMPLOYEES } from '../data/mock-module2-data';
import { EmployeeAccount } from '../models/module2.models';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  readonly employees = signal<EmployeeAccount[]>(
    MOCK_EMPLOYEES.map((employee) => structuredClone(employee)),
  );

  isUsernameUnique(username: string, excludedId?: number): boolean {
    return !this.employees().some((employee) =>
      employee.employeeId !== excludedId &&
      employee.username.toLowerCase() === username.trim().toLowerCase(),
    );
  }

  generateCode(): string {
    const existing = new Set(this.employees().map((employee) => employee.identificationCode));
    let code = '';
    do {
      code = String(Math.floor(100000 + Math.random() * 900000));
    } while (existing.has(code));
    return code;
  }

  getById(id: number): EmployeeAccount | undefined {
    return this.employees().find((employee) => employee.employeeId === id);
  }

  create(employee: EmployeeAccount): EmployeeAccount {
    this.employees.update((items) => [...items, employee]);
    return employee;
  }

  update(id: number, changes: EmployeeAccount): void {
    this.employees.update((items) =>
      items.map((item) => item.employeeId === id ? changes : item),
    );
  }
}
