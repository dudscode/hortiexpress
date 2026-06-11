import { Injectable, Signal, computed, signal } from '@angular/core';
import { Category } from '../models/category.model';

const MOCK_CATEGORIES: Category[] = [
  { id: 'todos', label: 'Todos', icon: 'layout-grid', isDefault: true },
  { id: 'frutas', label: 'Frutas', icon: 'apple', isDefault: false },
  { id: 'legumes', label: 'Legumes', icon: 'carrot', isDefault: false },
  { id: 'verduras', label: 'Verduras', icon: 'leaf', isDefault: false },
  { id: 'ofertas', label: 'Ofertas', icon: 'tag', isDefault: false },
  { id: 'laticinios', label: 'Laticínios', icon: 'cheese', isDefault: false },
  { id: 'padaria', label: 'Padaria', icon: 'bread', isDefault: false },
];

@Injectable({ providedIn: 'root' })
export class CategoryService {
  readonly categories: Signal<Category[]> = signal<Category[]>(MOCK_CATEGORIES);

  // Invariant: exactly one category has isDefault === true (enforced by tests),
  // so the lookup below always finds a match.
  readonly defaultCategoryId: Signal<string> = computed(
    () => this.categories().find((category) => category.isDefault)!.id,
  );
}
