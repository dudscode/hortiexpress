import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { APP_ICONS } from '../../core/icons';
import { Category } from '../../core/models/category.model';
import { CategoryTabsComponent } from './category-tabs.component';

const CATEGORIES: Category[] = [
  { id: 'todos', label: 'Todos', icon: 'layout-grid', isDefault: true },
  { id: 'frutas', label: 'Frutas', icon: 'apple', isDefault: false },
  { id: 'legumes', label: 'Legumes', icon: 'carrot', isDefault: false },
];

describe('CategoryTabsComponent', () => {
  let fixture: ComponentFixture<CategoryTabsComponent>;
  let component: CategoryTabsComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryTabsComponent],
      providers: [TablerIconsProvider.pick(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryTabsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('categories', CATEGORIES);
    fixture.componentRef.setInput('selectedCategoryId', 'todos');
    fixture.detectChanges();
  });

  function tabs(): HTMLButtonElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('.cat-tab'));
  }

  function activeTabs(): HTMLButtonElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('.cat-tab.active'));
  }

  it('renders one tab per category with its label', () => {
    const rendered = tabs();
    expect(rendered.length).toBe(3);
    expect(rendered.map((tab) => tab.textContent?.trim())).toEqual([
      'Todos',
      'Frutas',
      'Legumes',
    ]);
  });

  it('marks exactly one tab as active, matching selectedCategoryId', () => {
    const active = activeTabs();
    expect(active.length).toBe(1);
    expect(active[0].textContent?.trim()).toBe('Todos');
  });

  it('moves the active class when the selectedCategoryId input changes', () => {
    fixture.componentRef.setInput('selectedCategoryId', 'legumes');
    fixture.detectChanges();

    const active = activeTabs();
    expect(active.length).toBe(1);
    expect(active[0].textContent?.trim()).toBe('Legumes');
  });

  it('emits categorySelected with the clicked category id', () => {
    const emitted: string[] = [];
    component.categorySelected.subscribe((id) => emitted.push(id));

    tabs()[1].click();

    expect(emitted).toEqual(['frutas']);
  });
});
