import { TestBed } from '@angular/core/testing';
import { UserProfile } from '../models/user-profile.model';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  let service: ProfileService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProfileService);
  });

  it('starts with plausible pt-BR mock data', () => {
    expect(service.profile()).toEqual({
      fullName: 'Maria Oliveira',
      email: 'maria.oliveira@example.com',
      phone: '(11) 98765-4321',
      street: 'Avenida Paulista, 1578',
      city: 'São Paulo',
      zipCode: '01310-100',
    });
  });

  describe('updateProfile', () => {
    const updated: UserProfile = {
      fullName: 'João Souza',
      email: 'joao.souza@example.com',
      phone: '(21) 91234-5678',
      street: 'Rua das Laranjeiras, 45',
      city: 'Rio de Janeiro',
      zipCode: '22240-006',
    };

    it('replaces the whole profile', () => {
      service.updateProfile(updated);

      expect(service.profile()).toEqual(updated);
    });

    it('swaps the profile immutably so signal consumers react', () => {
      const before = service.profile();

      service.updateProfile(updated);
      const after = service.profile();

      expect(after).not.toBe(before);
      expect(after).not.toBe(updated);
      expect(before.fullName).toBe('Maria Oliveira');
    });
  });
});
