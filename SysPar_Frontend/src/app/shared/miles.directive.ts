import { Directive, ElementRef, HostListener, forwardRef, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Formatea un input numérico con puntos de miles (ej. 150000 -> 150.000)
 * mientras mantiene el valor del ngModel como number | null.
 */
@Directive({
  selector: 'input[appMiles]',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MilesDirective),
      multi: true,
    },
  ],
})
export class MilesDirective implements ControlValueAccessor {
  private el = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private onChange: (val: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  private formatear(digits: string): string {
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  @HostListener('input', ['$event.target.value'])
  onInput(raw: string) {
    const input = this.el.nativeElement;
    const cursor = input.selectionStart ?? raw.length;
    const digitosAntes = raw.slice(0, cursor).replace(/\D/g, '').length;

    const digits = raw.replace(/\D/g, '');
    if (!digits) {
      input.value = '';
      this.onChange(null);
      return;
    }

    const limpio = String(Number(digits));
    const formatted = this.formatear(limpio);
    input.value = formatted;

    // Recoloca el cursor respetando los dígitos escritos antes de él
    let pos = 0;
    let vistos = 0;
    while (pos < formatted.length && vistos < digitosAntes) {
      if (formatted[pos] !== '.') vistos++;
      pos++;
    }
    input.setSelectionRange(pos, pos);

    this.onChange(Number(limpio));
  }

  @HostListener('blur')
  onBlur() {
    this.onTouched();
  }

  writeValue(val: number | null | undefined) {
    if (val == null || Number.isNaN(val)) {
      this.el.nativeElement.value = '';
      return;
    }
    const digits = String(Math.round(val)).replace(/\D/g, '');
    this.el.nativeElement.value = digits ? this.formatear(digits) : '';
  }

  registerOnChange(fn: (val: number | null) => void) {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void) {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean) {
    this.el.nativeElement.disabled = isDisabled;
  }
}
