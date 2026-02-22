import { Component, inject, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { InterviewService } from '../../services/interview.service';

// Declare standard web speech api for TypeScript
declare var webkitSpeechRecognition: any;
declare var SpeechRecognition: any;

@Component({
    selector: 'app-interview',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './interview.component.html'
})
export class InterviewComponent implements OnDestroy {
    interviewService = inject(InterviewService);
    router = inject(Router);
    cdr = inject(ChangeDetectorRef);

    activeSession: any = null;
    questions: string[] = [];
    currentQuestionIndex = 0;

    // States
    sessionState: 'setup' | 'active' | 'feedback' | 'completed' = 'setup';
    interviewType = 'HR';
    isLoading = false;

    // Recording
    isRecording = false;
    transcript = '';
    recognition: any;

    // Current Feedback
    currentFeedback: any = null;
    allFeedbacks: any[] = [];

    constructor() {
        this.initSpeechRecognition();
    }

    initSpeechRecognition() {
        const win = window as any;
        const SpeechRecognitionAPI = win.SpeechRecognition || win.webkitSpeechRecognition;
        if (SpeechRecognitionAPI) {
            this.recognition = new SpeechRecognitionAPI();
            this.recognition.continuous = true;
            this.recognition.interimResults = true;

            this.recognition.onresult = (event: any) => {
                let finalTranscript = '';
                let interimTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }

                // Append finalized text and update current interim
                // In this simple version, we'll just track the whole final block
                if (finalTranscript) {
                    this.transcript += (this.transcript ? ' ' : '') + finalTranscript;
                }
                // Force angular detection for interim results
                this.cdr.detectChanges();
            };

            this.recognition.onerror = (event: any) => {
                console.error('Speech recognition error', event.error);
                this.isRecording = false;
            };
        } else {
            alert("Your Browser doesn't support speech recognition. Please try Google Chrome.");
        }
    }

    startInterview() {
        this.isLoading = true;
        this.interviewService.startSession(this.interviewType).subscribe({
            next: (res) => {
                this.activeSession = { _id: res.sessionId };
                this.questions = res.questions;
                this.currentQuestionIndex = 0;
                this.sessionState = 'active';
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Failed to start interview', err);
                alert('Failed to generate questions. Please try again.');
                this.isLoading = false;
            }
        });
    }

    toggleRecording() {
        if (this.isRecording) {
            this.recognition?.stop();
            this.isRecording = false;
        } else {
            this.transcript = ''; // Reset for the current question
            this.recognition?.start();
            this.isRecording = true;
        }
    }

    submitAnswer() {
        if (!this.transcript.trim()) {
            alert("No audio recorded or transcript is empty. Try speaking again or typing.");
            return;
        }

        this.isLoading = true;
        const currentQ = this.questions[this.currentQuestionIndex];

        this.interviewService.submitAnswer(
            this.activeSession._id,
            currentQ,
            this.interviewType,
            this.transcript
        ).subscribe({
            next: (res) => {
                this.currentFeedback = res.feedback;
                this.allFeedbacks.push(this.currentFeedback);
                this.sessionState = 'feedback';
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Submit error:', err);
                alert('Error analyzing answer. Please try again.');
                this.isLoading = false;
            }
        });
    }

    nextQuestion() {
        this.currentFeedback = null;
        this.transcript = '';

        if (this.currentQuestionIndex < this.questions.length - 1) {
            this.currentQuestionIndex++;
            this.sessionState = 'active';
        } else {
            this.completeInterview();
        }
    }

    completeInterview() {
        this.isLoading = true;
        this.interviewService.completeSession(this.activeSession._id, this.allFeedbacks).subscribe({
            next: () => {
                this.sessionState = 'completed';
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Completion error', err);
                this.isLoading = false;
            }
        });
    }

    goHome() {
        this.router.navigate(['/dashboard']);
    }

    ngOnDestroy() {
        if (this.recognition) {
            this.recognition.stop();
        }
    }
}
