import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  let fixture: ComponentFixture<FooterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();
  });

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  it('renders the three placeholder links', () => {
    const links = Array.from(
      fixture.nativeElement.querySelectorAll('.footer-links a') as NodeListOf<HTMLElement>,
    ).map((a) => a.textContent?.trim());

    expect(links).toEqual(['Sobre nós', 'Contato', 'Política de privacidade']);
  });

  it('renders the three social text links with accessible labels', () => {
    expect(query('[aria-label="Instagram"]')).not.toBeNull();
    expect(query('[aria-label="WhatsApp"]')).not.toBeNull();
    expect(query('[aria-label="Facebook"]')).not.toBeNull();

    const links = Array.from(
      fixture.nativeElement.querySelectorAll('.footer-social a') as NodeListOf<HTMLElement>,
    ).map((a) => a.textContent?.trim());
    expect(links).toEqual(['Instagram', 'WhatsApp', 'Facebook']);
  });

  it('renders the logo text containing "HortiExpress"', () => {
    expect(query('.footer-logo')?.textContent).toContain('HortiExpress');
  });
});
