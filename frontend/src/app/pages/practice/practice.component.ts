import { Component, inject, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PracticeService } from '../../services/practice.service';

@Component({
    selector: 'app-practice',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './practice.component.html'
})
export class PracticeComponent implements OnDestroy {
    practiceService = inject(PracticeService);
    router = inject(Router);
    cdr = inject(ChangeDetectorRef);

    // Core State
    sessionState: 'setup' | 'prompt' | 'feedback' = 'setup';
    scenarios = [
        'Self Introduction',
        'Project Explanation',
        'Status Update',
        'Manager Communication',
        'Client Communication'
    ];
    selectedScenario = this.scenarios[0];

    // Active Data
    activeSession: any = null;
    generatedPrompt: any = null;
    isLoading = false;

    // Recording
    isRecording = false;
    transcript = '';
    recognition: any;
    currentFeedback: any = null;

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
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    }
                }
                if (finalTranscript) {
                    this.transcript += (this.transcript ? ' ' : '') + finalTranscript;
                }
                this.cdr.detectChanges();
            };

            this.recognition.onerror = (event: any) => {
                console.error('Speech recognition error', event);
                this.isRecording = false;
            };
        } else {
            console.warn("Speech recognition not supported");
        }
    }

    startPractice() {
        this.isLoading = true;
        this.practiceService.startPractice(this.selectedScenario).subscribe({
            next: (res) => {
                // The backend returns { sessionId, practicePrompt }
                this.activeSession = { _id: res.sessionId };
                this.generatedPrompt = res.practicePrompt;
                this.sessionState = 'prompt';
                this.isLoading = false;
            },
            error: (err) => {
                console.error(err);
                alert('Failed to generate scenario constraints. Try again.');
                this.isLoading = false;
            }
        });
    }

    toggleRecording() {
        if (this.isRecording) {
            this.recognition?.stop();
            this.isRecording = false;
        } else {
            if (this.transcript.length > 0) this.transcript = '';
            this.recognition?.start();
            this.isRecording = true;
        }
    }

    submitPractice() {
        if (!this.transcript.trim()) {
            alert("Please record or type an answer first.");
            return;
        }

        this.isLoading = true;
        this.practiceService.evaluatePractice(
            this.activeSession._id,
            this.generatedPrompt.prompt,
            this.selectedScenario,
            this.transcript
        ).subscribe({
            next: (res) => {
                this.currentFeedback = res.feedback;
                // Auto-complete the practice run since it's a single question format
                this.practiceService.completePractice(this.activeSession._id, [this.currentFeedback]).subscribe();

                this.sessionState = 'feedback';
                this.isLoading = false;
            },
            error: (err) => {
                console.error(err);
                alert('Failed evaluating practice');
                this.isLoading = false;
            }
        });
    }

    reset() {
        this.sessionState = 'setup';
        this.activeSession = null;
        this.generatedPrompt = null;
        this.currentFeedback = null;
        this.transcript = '';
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
