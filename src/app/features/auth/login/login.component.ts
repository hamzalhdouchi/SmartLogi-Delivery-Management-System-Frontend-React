import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { login, loginAsRecipient } from '../../../store/auth/auth.actions';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
    templateUrl: './login.component.html'
})
export class LoginComponent implements OnInit {
    loginForm!: FormGroup;
    recipientForm!: FormGroup;
    isLoading = false; // logic moved to store, but can keep for local state or selector
    showPassword = false;
    returnUrl = '/dashboard';
    loginMode: 'user' | 'recipient' = 'user';

    private store = inject(Store);
    private fb = inject(FormBuilder);
    private authService = inject(AuthService); // Still needed for helpers like isAuthenticated
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private notificationService = inject(NotificationService);

    constructor() { }

    ngOnInit(): void {
        this.initForms();

        if (this.authService.isAuthenticated()) {
            // Check if user is a recipient and redirect accordingly
            const user = this.authService.getStoredUser();
            if (user?.role) {
                const role = user.role;
                const isRecipient = Array.isArray(role)
                    ? role.includes('ROLE_DESTINATAIRE')
                    : role === 'ROLE_DESTINATAIRE';

                console.log('User already authenticated. Redirecting...', { isRecipient });
                if (isRecipient) {
                    this.router.navigate(['/dashboard/recipient']);
                } else {
                    this.router.navigate(['/dashboard']);
                }
            } else {
                this.router.navigate(['/dashboard']);
            }
            return;
        }

        this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
    }

    private initForms(): void {
        this.loginForm = this.fb.group({
            username: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(6)]]
        });

        this.recipientForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]]
        });
    }

    setLoginMode(mode: 'user' | 'recipient'): void {
        this.loginMode = mode;
    }

    onSubmit(): void {
        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }

        // this.isLoading = true; // Handled by Store selectors ideally
        const request = this.loginForm.value;
        this.store.dispatch(login({ request }));

        // Navigation handled in Effects or we subscribe to actions here
        // For simplicity, we can keep using Effects for success navigation
    }

    onRecipientSubmit(): void {
        if (this.recipientForm.invalid) {
            this.recipientForm.markAllAsTouched();
            return;
        }

        const email = this.recipientForm.get('email')?.value;
        this.store.dispatch(loginAsRecipient({ email }));
    }

    togglePassword(): void {
        this.showPassword = !this.showPassword;
    }

    loginWithGoogle(): void {
        this.authService.loginWithGoogle();
    }

    loginWithGitHub(): void {
        this.authService.loginWithGitHub();
    }

    getError(field: string, form: FormGroup = this.loginForm): string {
        const control = form.get(field);
        if (control?.hasError('required')) return 'Ce champ est requis';
        if (control?.hasError('email')) return 'Email invalide';
        if (control?.hasError('minlength')) return `Minimum ${control.errors?.['minlength'].requiredLength} caractères`;
        return '';
    }

    isFieldInvalid(field: string, form: FormGroup = this.loginForm): boolean {
        const control = form.get(field);
        return !!(control?.invalid && control?.touched);
    }
}
