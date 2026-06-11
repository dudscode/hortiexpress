import { TestBed } from '@angular/core/testing';
import { CategoryService } from './category.service';

describe('CategoryService', () => {
  let service: CategoryService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CategoryService);
  });

  describe('categories', () => {
    it('returns exactly 7 categories in order', () => {
      const categories = service.categories();

      expect(categories).toHaveLength(7);
      expect(categories.map((c) => c.id)).toEqual([
        'todos',
        'frutas',
        'legumes',
        'verduras',
        'ofertas',
        'laticinios',
        'padaria',
      ]);
    });

    it('exposes label and icon for each category', () => {
      expect(service.categories()).toEqual([
        { id: 'todos', label: 'Todos', icon: 'layout-grid', isDefault: true },
        { id: 'frutas', label: 'Frutas', icon: 'apple', isDefault: false },
        { id: 'legumes', label: 'Legumes', icon: 'carrot', isDefault: false },
        { id: 'verduras', label: 'Verduras', icon: 'leaf', isDefault: false },
        { id: 'ofertas', label: 'Ofertas', icon: 'tag', isDefault: false },
        { id: 'laticinios', label: 'Laticínios', icon: 'cheese', isDefault: false },
        { id: 'padaria', label: 'Padaria', icon: 'bread', isDefault: false },
      ]);
    });

    it('has exactly one default category (invariant)', () => {
      const defaults = service.categories().filter((c) => c.isDefault);

      expect(defaults).toHaveLength(1);
    });
  });

  describe('defaultCategoryId', () => {
    it('resolves to "todos"', () => {
      expect(service.defaultCategoryId()).toBe('todos');
    });
  });
});
