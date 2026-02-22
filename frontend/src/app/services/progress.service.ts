import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment.development';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ProgressService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/progress`;

    getDashboardStats(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/dashboard`);
    }

    getRecentSessions(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/recent`);
    }
}
