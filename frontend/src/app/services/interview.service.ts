import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment.development';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class InterviewService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/interview`;

    startSession(type: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/start`, { interviewType: type });
    }

    submitAnswer(sessionId: string, question: string, context: string, transcript: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/evaluate`, {
            sessionId,
            question,
            interviewType: context,
            transcript
        });
    }

    completeSession(sessionId: string, feedbacks: any[]): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/complete`, { sessionId, feedbacks });
    }
}
