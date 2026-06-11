import { ApplicationConfig, LOCALE_ID } from '@angular/core';
import { provideRouter } from '@angular/router';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { routes } from './app.routes';
import { APP_ICONS } from './core/icons';

registerLocaleData(localePt);

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    TablerIconsProvider.pick(APP_ICONS),
  ],
};
