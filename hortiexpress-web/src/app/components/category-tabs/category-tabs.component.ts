import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';

import { Category } from '../../core/models/category.model';

@Component({
  selector: 'app-category-tabs',
  standalone: true,
  imports: [TablerIconsModule],
  template: `
    <div class="cats-bar">
      @for (category of categories(); track category.id) {
        <button
          type="button"
          class="cat-tab"
          [class.active]="category.id === selectedCategoryId()"
          (click)="categorySelected.emit(category.id)"
        >
          <i-tabler [name]="category.icon" aria-hidden="true"></i-tabler>
          {{ category.label }}
        </button>
      }
    </div>
  `,
  styleUrl: './category-tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryTabsComponent {
  readonly categories = input.required<Category[]>();
  readonly selectedCategoryId = input.required<string>();
  readonly categorySelected = output<string>();
}
