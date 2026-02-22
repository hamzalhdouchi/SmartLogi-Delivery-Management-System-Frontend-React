import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class CustomValidators {
    static noSpecialCharacters(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            if (!control.value) {
                return null;
            }
            const valid = /^[a-zA-Z0-9\s]*$/.test(control.value);
            return valid ? null : { hasSpecialCharacters: true };
        };
    }

    static phoneNumber(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            if (!control.value) {
                return null;
            }
            const valid = /^(?:(?:\+|00)212|0)[5-7]\d{8}$/.test(control.value);
            return valid ? null : { invalidPhoneNumber: true };
        };
    }

    static minWords(min: number): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            if (!control.value) {
                return null;
            }
            const words = control.value.trim().split(/\s+/).length;
            return words >= min ? null : { minWords: { required: min, actual: words } };
        };
    }
}
