import { Routes } from '@angular/router';

import { HomePage } from './pages/home/home.page';

export const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'carrinho', loadComponent: () => import('./pages/cart/cart.page').then((m) => m.CartPage) },
  { path: 'perfil', loadComponent: () => import('./pages/profile/profile.page').then((m) => m.ProfilePage) },
  { path: 'checkout', loadComponent: () => import('./pages/checkout/checkout.page').then((m) => m.CheckoutPage) },
  { path: '**', redirectTo: '' },
];
