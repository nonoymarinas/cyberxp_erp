import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CxpInputSelect } from './cxp-input-select';

@Component({
  imports: [CxpInputSelect, ReactiveFormsModule],
  template: `
    <cxp-input-select name="suffix" [options]="options" [formControl]="suffix" />
    <cxp-input-select name="required" [options]="options" [formControl]="required" />
  `,
})
class SelectForm {
  readonly options = [{ value: 12, label: 'Jr' }];
  readonly suffix = new FormControl<number | null>(null);
  readonly required = new FormControl<number | null>(null, Validators.required);
}

describe('CxpInputSelect nullable selection', () => {
  let fixture: ComponentFixture<SelectForm>;
  let root: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectForm);
    fixture.detectChanges();
    root = fixture.nativeElement;
  });

  function field(name: string): HTMLInputElement {
    return root.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
  }

  function choices(input: HTMLInputElement): HTMLElement[] {
    return Array.from(input.closest('cxp-input-select')!.querySelectorAll<HTMLElement>('[role="option"]'));
  }

  function open(input: HTMLInputElement): void {
    input.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
  }

  function choose(option: HTMLElement): void {
    option.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    fixture.detectChanges();
  }

  it('starts empty and clears to null while keeping None available', () => {
    const input = field('suffix');
    expect(input.value).toBe('');
    expect(input.placeholder).toBe('');
    open(input);
    expect(choices(input).map(option => option.textContent.trim())).toEqual(['None', 'Jr']);
    choose(choices(input)[1]);
    expect(fixture.componentInstance.suffix.value).toBe(12);
    expect(input.value).toBe('Jr');

    open(input);
    choose(choices(input)[0]);
    expect(fixture.componentInstance.suffix.value).toBeNull();
    expect(JSON.stringify({ suffixId: fixture.componentInstance.suffix.value })).toBe('{"suffixId":null}');
    expect(input.value).toBe('');
    expect(input.placeholder).toBe('');
    open(input);
    expect(choices(input)[0].textContent.trim()).toBe('None');
  });

  it('respects reactive required validation without a required input binding', () => {
    const input = field('required');
    expect(fixture.componentInstance.required.hasError('required')).toBe(true);
    expect(input.placeholder).toBe('Select an option');
    open(input);
    expect(choices(input).map(option => option.textContent.trim())).toEqual(['Jr']);
    choose(choices(input)[0]);
    expect(fixture.componentInstance.required.valid).toBe(true);
  });
});
