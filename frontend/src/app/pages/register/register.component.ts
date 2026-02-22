import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './register.component.html'
})
export class RegisterComponent {
    authService = inject(AuthService);
    router = inject(Router);

    name = '';
    email = '';
    password = '';
    error = '';
    loading = false;

    onSubmit() {
        if (!this.name || !this.email || !this.password) {
            this.error = 'Please fill in all fields';
            return;
        }

        if (this.password.length < 6) {
            this.error = 'Password must be at least 6 characters long';
            return;
        }

        this.loading = true;
        this.error = '';

        this.authService.register({ name: this.name, email: this.email, password: this.password }).subscribe({
            next: () => {
                this.router.navigate(['/dashboard']);
            },
            error: (err) => {
                this.error = err.error?.message || 'Registration failed. Please try again.';
                this.loading = false;
            }
        });
    }
}
