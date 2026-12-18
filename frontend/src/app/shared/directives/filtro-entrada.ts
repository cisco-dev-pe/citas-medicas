import { Directive, ElementRef, inject } from '@angular/core';
import { limpiarDigitos, limpiarLetras } from '../utils/validaciones';

function aplicarFiltro(input: HTMLInputElement, limpiar: (valor: string) => string): void {
  const limpio = limpiar(input.value);

  if (limpio !== input.value) {
    input.value = limpio;
    input.dispatchEvent(new Event('input'));
  }
}

@Directive({
  selector: 'input[appSoloLetras]',
  host: { '(input)': 'filtrar()' }
})
export class SoloLetras {

  private input = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;

  filtrar(): void {
    aplicarFiltro(this.input, limpiarLetras);
  }
}

@Directive({
  selector: 'input[appSoloNumeros]',
  host: { '(input)': 'filtrar()' }
})
export class SoloNumeros {

  private input = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;

  filtrar(): void {
    const maximo = this.input.maxLength > 0 ? this.input.maxLength : Infinity;
    aplicarFiltro(this.input, valor => limpiarDigitos(valor, maximo));
  }
}
