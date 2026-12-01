import {
    Component,
    inject,
    signal,
} from '@angular/core';

import {
    ReactiveFormsModule,
    FormBuilder,
    Validators,
} from '@angular/forms';

import { Router } from '@angular/router';

import { finalize } from 'rxjs';

import {
    AuthService,
} from '../../../core/services/auth.service';

@Component({

    selector: 'app-login',

    standalone: true,

    imports: [
        ReactiveFormsModule,
    ],

    templateUrl: './login.component.html',

    styleUrl: './login.component.scss',

})
export class LoginComponent {

    private readonly fb = inject(FormBuilder);

    private readonly authService = inject(AuthService);

    private readonly router = inject(Router);

    readonly loading = signal(false);

    readonly errorMessage = signal('');

    readonly showPassword = signal(false);

    readonly loginForm = this.fb.nonNullable.group({

        tenant: [
            '',
            [
                Validators.required,
                Validators.pattern(/^[a-z0-9-]+$/),
                Validators.minLength(2),
                Validators.maxLength(100),
            ],
        ],

        email: [
            '',
            [
                Validators.required,
                Validators.email,
                Validators.maxLength(255),
            ],
        ],

        password: [
            '',
            [
                Validators.required,
                Validators.minLength(8),
                Validators.maxLength(72),
            ],
        ],

    });

    togglePassword(): void {

        this.showPassword.update(
            value => !value,
        );

    }

    submit(): void {

        this.errorMessage.set('');

        if (this.loginForm.invalid) {

            this.loginForm.markAllAsTouched();

            return;

        }

        if (this.loading()) {
            return;
        }

        this.loading.set(true);

        const form = this.loginForm.getRawValue();

        this.authService.login({

            tenant: form.tenant.trim().toLowerCase(),

            email: form.email.trim().toLowerCase(),

            password: form.password,

        }).pipe(

            finalize(() => {

                this.loading.set(false);

            }),

        ).subscribe({

            next: () => {

                void this.router.navigate([
                    '/dashboard',
                ]);

            },

            error: error => {

                if (error.status === 401) {

                    this.errorMessage.set(
                        'La empresa, correo o contraseña son incorrectos.',
                    );

                } else if (error.status === 0) {

                    this.errorMessage.set(
                        'No fue posible conectar con el servidor.',
                    );

                } else if (error.status === 400) {

                    this.errorMessage.set(
                        'Verifica los datos ingresados.',
                    );

                } else {

                    this.errorMessage.set(
                        'Ocurrió un error al iniciar sesión.',
                    );

                }

            },

        });

    }

}