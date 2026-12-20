import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { EmployeeAccount } from '../models/module2.models';
import { ApiEmployee, apiStatus, mapEmployee, toEmployeeRequest } from './api-map';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/employees`;
  readonly employees = signal<EmployeeAccount[]>([]);

  loadAll(): Promise<void> {
    return firstValueFrom(this.http.get<ApiEmployee[]>(this.baseUrl))
      .then((response) => this.employees.set(response.map(mapEmployee)))
      .catch(() => this.employees.set([]));
  }

  getById(id: string): EmployeeAccount | undefined {
    return this.employees().find((employee) => employee.employeeId === id);
  }

  isUsernameUnique(username: string, excludedId?: string): boolean {
    return !this.employees().some((employee) =>
      employee.employeeId !== excludedId &&
      employee.username.toLowerCase() === username.trim().toLowerCase(),
    );
  }

  generateCode(): string {
    return '';
  }

  create(employee: EmployeeAccount): void {
    this.http.post<ApiEmployee>(this.baseUrl, toEmployeeRequest(employee)).subscribe((response) => {
      const created = mapEmployee(response);
      const apply = (saved: EmployeeAccount) => this.employees.update((items) => [...items, saved]);
      if (employee.status === 'Inactive') {
        this.http.patch<ApiEmployee>(`${this.baseUrl}/${created.employeeId}/status`, { status: 'inactive' }).subscribe((updated) => apply(mapEmployee(updated)));
      } else {
        apply(created);
      }
    });
  }

  update(id: string, changes: EmployeeAccount): void {
    this.http.put<ApiEmployee>(`${this.baseUrl}/${id}`, toEmployeeRequest(changes)).subscribe(() => {
      this.http.patch<ApiEmployee>(`${this.baseUrl}/${id}/status`, { status: apiStatus(changes.status) }).subscribe((updated) => {
        const employee = mapEmployee(updated);
        this.employees.update((items) => items.map((item) => item.employeeId === id ? employee : item));
      });
    });
  }
}
