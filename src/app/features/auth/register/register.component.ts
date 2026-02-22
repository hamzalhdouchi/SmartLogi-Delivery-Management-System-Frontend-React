import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { register } from '../../../store/auth/auth.actions';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
    templateUrl: './register.component.html'
})
export class RegisterComponent implements OnInit {
    registerForm!: FormGroup;
    isLoading = false;
    showPassword = false;

    private store = inject(Store);
    private fb = inject(FormBuilder);
    // AuthService imported but maybe not used if we dispatch actions? 
    // Wait, actions dispatch effect which calls AuthService. 
    // We might need AuthService for isAuthenticated check in ngOnInit though.
    private authService = inject(AuthService);
    private router = inject(Router);
    private notificationService = inject(NotificationService);

    constructor() { }

    ngOnInit(): void {
        if (this.authService.isAuthenticated()) {
            this.router.navigate(['/dashboard']);
            return;
        }

        this.initForm();
    }

    private initForm(): void {
        this.registerForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(8)]],
            confirmPassword: ['', [Validators.required]],
            nom: ['', [Validators.required]],
            prenom: ['', [Validators.required]],
            telephone: [''],
            adresse: ['', [Validators.required]],
            role: ['ROLE_CLIENT', [Validators.required]]
        }, {
            validators: this.passwordMatchValidator
        });
    }



    private passwordMatchValidator(form: FormGroup) {
        const password = form.get('password');
        const confirmPassword = form.get('confirmPassword');

        if (password?.value !== confirmPassword?.value) {
            confirmPassword?.setErrors({ mismatch: true });
        }
        return null;
    }

    onSubmit(): void {
        if (this.registerForm.invalid) {
            this.registerForm.markAllAsTouched();
            return;
        }

        const { confirmPassword, ...userData } = this.registerForm.value;
        this.store.dispatch(register({ request: userData }));
    }

    togglePassword(): void {
        this.showPassword = !this.showPassword;
    }

    getError(field: string): string {
        const control = this.registerForm.get(field);
        if (control?.hasError('required')) return 'Ce champ est requis';
        if (control?.hasError('email')) return 'Email invalide';
        if (control?.hasError('minlength')) {
            return `Minimum ${control.errors?.['minlength'].requiredLength} caractères`;
        }
        if (control?.hasError('mismatch')) return 'Les mots de passe ne correspondent pas';
        return '';
    }

    isFieldInvalid(field: string): boolean {
        const control = this.registerForm.get(field);
        return !!(control?.invalid && control?.touched);
    }
}
