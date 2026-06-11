import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TablerIconsProvider } from 'angular-tabler-icons';

import { APP_ICONS } from '../../core/icons';
import { HeroComponent } from './hero.component';

describe('HeroComponent', () => {
  let fixture: ComponentFixture<HeroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeroComponent],
      providers: [TablerIconsProvider.pick(APP_ICONS)],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroComponent);
    fixture.detectChanges();
  });

  it('renders the hero title', () => {
    const title = fixture.nativeElement.querySelector('.hero-title') as HTMLElement;
    expect(title.textContent?.trim()).toBe('Fresquinho direto do produtor para sua mesa');
  });

  it('renders the delivery tag text', () => {
    const tag = fixture.nativeElement.querySelector('.hero-tag') as HTMLElement;
    expect(tag.textContent).toContain('Entrega em até 2h');
  });

  it('renders both CTA placeholder buttons', () => {
    const whiteBtn = fixture.nativeElement.querySelector('.btn-white') as HTMLButtonElement;
    const outlineBtn = fixture.nativeElement.querySelector('.btn-outline') as HTMLButtonElement;

    expect(whiteBtn.textContent?.trim()).toBe('Ver produtos');
    expect(whiteBtn.type).toBe('button');
    expect(outlineBtn.textContent?.trim()).toBe('Nossas ofertas');
    expect(outlineBtn.type).toBe('button');
  });

  it('renders exactly 3 featured hero cards', () => {
    const cards = fixture.nativeElement.querySelectorAll('.hero-card');
    expect(cards.length).toBe(3);

    const names = Array.from(cards).map(
      (card) => (card as HTMLElement).querySelector('.hero-card-name')?.textContent?.trim(),
    );
    expect(names).toEqual(['Abacate', 'Morango', 'Brócolis']);
  });
});
