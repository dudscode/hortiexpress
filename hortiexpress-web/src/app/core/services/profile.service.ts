import { Injectable, Signal, signal } from '@angular/core';
import { UserProfile } from '../models/user-profile.model';

/** Plausible fictitious pt-BR data for the single anonymous shopper (FR-019). */
const MOCK_PROFILE: UserProfile = {
  fullName: 'Maria Oliveira',
  email: 'maria.oliveira@example.com',
  phone: '(11) 98765-4321',
  street: 'Avenida Paulista, 1578',
  city: 'São Paulo',
  zipCode: '01310-100',
};

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly profileState = signal<UserProfile>(MOCK_PROFILE);

  /** Current customer profile; initialized with plausible pt-BR mock data. */
  readonly profile: Signal<UserProfile> = this.profileState.asReadonly();

  /** Replaces the whole profile (immutable swap). */
  updateProfile(profile: UserProfile): void {
    this.profileState.set({ ...profile });
  }
}
