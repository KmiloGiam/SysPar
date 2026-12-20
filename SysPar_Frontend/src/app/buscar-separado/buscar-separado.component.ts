import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, of, switchMap, catchError } from 'rxjs';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MilesDirective } from '../shared/miles.directive';
import { Separado, SeparadoService, TipoIdentificacion } from '../separados/separado.service';

@Component({
  selector: 'app-buscar-separado',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe, MilesDirective],
  templateUrl: './buscar-separado.component.html',
  styleUrl: './buscar-separado.component.css',
})
export class BuscarSeparadoComponent {
  private service = inject(SeparadoService);

  termino = '';
  resultados: Separado[] = [];
  buscado = false;
  error = '';
  mensaje = '';

  tipos: TipoIdentificacion[] = ['CC', 'CE', 'TI', 'NIT', 'PASAPORTE', 'PPT'];

  // Edición de datos del comprador
  editandoId: number | null = null;
  edit = {
    nombreComprador: '',
    tipoIdentificacion: 'CC' as TipoIdentificacion,
    identificacion: '',
    direccion: '',
    telefono: '',
    caracteristicas: '',
  };

  // Registro de abono
  abonandoId: number | null = null;
  montoAbono: number | null = null;
  notaAbono = '';

  private ultimaBusqueda = '';
  private escritura$ = new Subject<string>();

  constructor() {
    // Búsqueda dinámica: espera 250 ms tras la última tecla y cancela la petición anterior
    this.escritura$
      .pipe(
        debounceTime(250),
        switchMap((q) => {
          this.ultimaBusqueda = q;
          if (!q) return of(null);
          return this.service.buscar(q).pipe(
            catchError(() => {
              this.error = 'No se pudo conectar con el backend';
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((r) => {
        if (r === null) {
          if (!this.ultimaBusqueda) {
            this.resultados = [];
            this.buscado = false;
          }
          return;
        }
        this.resultados = r;
        this.buscado = true;
        this.error = '';
      });
  }

  alEscribir(valor: string) {
    this.escritura$.next(valor.trim());
  }

  buscar() {
    const q = this.termino.trim();
    this.escritura$.next(q);
  }

  private refrescar() {
    if (!this.ultimaBusqueda) return;
    this.service.buscar(this.ultimaBusqueda).subscribe({
      next: (r) => {
        this.resultados = r;
        this.buscado = true;
      },
      error: () => (this.error = 'No se pudo conectar con el backend'),
    });
  }

  limpiar() {
    this.termino = '';
    this.ultimaBusqueda = '';
    this.resultados = [];
    this.buscado = false;
    this.error = '';
    this.mensaje = '';
    this.cerrarPaneles();
  }

  private cerrarPaneles() {
    this.editandoId = null;
    this.abonandoId = null;
    this.montoAbono = null;
    this.notaAbono = '';
  }

  private msgError(e: HttpErrorResponse, defecto: string) {
    return typeof e.error === 'string' && e.error ? e.error : defecto;
  }

  // ---- Editar ----
  abrirEditar(s: Separado) {
    this.cerrarPaneles();
    this.editandoId = s.id;
    this.edit = {
      nombreComprador: s.nombreComprador,
      tipoIdentificacion: s.tipoIdentificacion,
      identificacion: s.identificacion,
      direccion: s.direccion,
      telefono: s.telefono,
      caracteristicas: s.caracteristicas ?? '',
    };
    this.error = '';
    this.mensaje = '';
  }

  guardarEdicion(s: Separado) {
    const e = this.edit;
    if (!e.nombreComprador.trim() || !e.identificacion.trim() || !e.direccion.trim() || !e.telefono.trim()) {
      this.error = 'Completa todos los campos obligatorios';
      return;
    }
    this.service
      .editar(s.id, {
        ...e,
        items: s.items.map((i) => ({ productoId: i.producto.id!, cantidad: i.cantidad })),
        abono: s.abono,
      })
      .subscribe({
        next: () => {
          this.cerrarPaneles();
          this.mensaje = 'Separado actualizado';
          this.error = '';
          this.refrescar();
        },
        error: (err: HttpErrorResponse) => (this.error = this.msgError(err, 'No se pudo actualizar')),
      });
  }

  // ---- Abonar ----
  abrirAbono(s: Separado) {
    this.cerrarPaneles();
    this.abonandoId = s.id;
    this.error = '';
    this.mensaje = '';
  }

  registrarAbono(s: Separado) {
    if (!this.montoAbono || this.montoAbono <= 0) {
      this.error = 'Ingresa un monto mayor a 0';
      return;
    }
    this.service.abonar(s.id, this.montoAbono, this.notaAbono.trim()).subscribe({
      next: () => {
        this.cerrarPaneles();
        this.mensaje = 'Abono registrado';
        this.error = '';
        this.refrescar();
      },
      error: (err: HttpErrorResponse) => (this.error = this.msgError(err, 'No se pudo registrar el abono')),
    });
  }

  // ---- Eliminar ----
  eliminar(s: Separado) {
    const msg = `¿Eliminar el separado de "${s.nombreComprador}"? Se borrará también su historial de abonos.`;
    if (!confirm(msg)) return;
    this.service.eliminar(s.id).subscribe({
      next: () => {
        this.cerrarPaneles();
        this.mensaje = 'Separado eliminado';
        this.error = '';
        this.refrescar();
      },
      error: () => (this.error = 'No se pudo eliminar el separado'),
    });
  }

  saldo(s: Separado): number {
    return s.valorTotal - s.abono;
  }
}
