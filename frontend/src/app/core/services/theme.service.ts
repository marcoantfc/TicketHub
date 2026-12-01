import {
    Injectable,
    signal,
    effect,
    inject,
} from '@angular/core';

import { DOCUMENT } from '@angular/common';

export type Theme = 'light' | 'dark';

@Injectable({
    providedIn: 'root',
})
export class ThemeService {

    private readonly document = inject(DOCUMENT);

    private readonly storageKey = 'tickethub_theme';

    readonly theme = signal<Theme>(
        this.getSavedTheme(),
    );

    constructor() {

        effect(() => {

            const theme = this.theme();

            this.document.documentElement.setAttribute(
                'data-bs-theme',
                theme,
            );

            try {

                localStorage.setItem(
                    this.storageKey,
                    theme,
                );

            } catch {
                // El almacenamiento puede no estar disponible.
            }

        });

    }

    toggle(): void {

        this.theme.update(
            current => current === 'light'
                ? 'dark'
                : 'light',
        );

    }

    private getSavedTheme(): Theme {

        try {

            const stored = localStorage.getItem(
                this.storageKey,
            );

            return stored === 'dark'
                ? 'dark'
                : 'light';

        } catch {

            return 'light';

        }

    }

}