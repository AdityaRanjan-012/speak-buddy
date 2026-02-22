import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment.development';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private apiUrl = `${environment.apiUrl}/auth`;

    // Reactive state for the currently logged in user
    private currentUserSubject = new BehaviorSubject<any>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor() {
        this.checkToken();
    }

    get currentUserValue() {
        return this.currentUserSubject.value;
    }

    login(credentials: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
            tap(res => {
                if (res.success && res.token) {
                    localStorage.setItem('token', res.token);
                    this.currentUserSubject.next(res.user);
                }
            })
        );
    }

    register(userData: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/register`, userData).pipe(
            tap(res => {
                if (res.success && res.token) {
                    localStorage.setItem('token', res.token);
                    this.currentUserSubject.next(res.user);
                }
            })
        );
    }

    logout() {
        localStorage.removeItem('token');
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
    }

    checkToken() {
        const token = localStorage.getItem('token');
        if (token) {
            // Decode JWT logic could go here, or we trust it until an API call fails with 401
            // For now we'll fetch the current user profile from backend (if we had a /me endpoint)
            // Since we don't, we will assume they are logged in.
            // A more robust implementation decodes the JWT subject
            this.currentUserSubject.next({ tokenVerified: true });
        }
    }

    isAuthenticated(): boolean {
        return !!localStorage.getItem('token');
    }
}
