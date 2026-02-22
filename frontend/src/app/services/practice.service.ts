import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment.development';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class PracticeService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/practice`;

    startPractice(scenario: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/start`, { scenario });
    }

    evaluatePractice(sessionId: string, question: string, scenario: string, transcript: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/evaluate`, {
            sessionId,
            question,
            scenario,
            transcript
        });
    }

    completePractice(sessionId: string, feedbacks: any[]): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/complete`, { sessionId, feedbacks });
    }
}
