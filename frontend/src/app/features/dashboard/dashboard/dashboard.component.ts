import {
    Component,
    inject,
    OnInit,
    signal,
} from '@angular/core';

import {
    AuthService,
} from '../../../core/services/auth.service';

@Component({

    selector: 'app-dashboard',

    standalone: true,

    imports: [],

    templateUrl: './dashboard.component.html',

    styleUrl: './dashboard.component.scss',

})
export class DashboardComponent implements OnInit {

    readonly auth = inject(AuthService);

    readonly profileError = signal('');

    ngOnInit(): void {

        this.auth.getProfile().subscribe({

            error: error => {

                if (error.status !== 401) {

                    this.profileError.set(
                        'No fue posible verificar el perfil.',
                    );

                }

            },

        });

    }

    logout(): void {

        this.auth.logout();

    }

}