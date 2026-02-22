import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Role } from '../../core/models/role.enum';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
      <div class="flex items-center justify-center h-64">
        <p class="text-gray-500">Redirecting to your dashboard...</p>
      </div>
    `
})
export class DashboardComponent implements OnInit {
    constructor(
        private authService: AuthService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.redirectToDashboard();
    }

    private redirectToDashboard(): void {
        const user = this.authService.getStoredUser();
        console.log('Stored user:', user);
        console.log('User roles:', user?.role);
        console.log('Checking MANAGER:', Role.MANAGER, '-> hasRole:', this.authService.hasRole(Role.MANAGER));
        console.log('Checking DRIVER:', Role.DRIVER, '-> hasRole:', this.authService.hasRole(Role.DRIVER));
        console.log('Checking CLIENT:', Role.CLIENT, '-> hasRole:', this.authService.hasRole(Role.CLIENT));

        if (this.authService.hasRole(Role.MANAGER)) {
            this.router.navigate(['/dashboard/manager']);
        } else if (this.authService.hasRole(Role.DRIVER)) {
            this.router.navigate(['/dashboard/driver']);
        } else if (this.authService.hasRole(Role.CLIENT) || this.authService.hasRole(Role.RECIPIENT)) {
            this.router.navigate(['/dashboard/client']);
        } else {
            this.router.navigate(['/dashboard/client']);
        }
    }
}
