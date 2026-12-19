import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Producto, ProductoService } from '../productos/producto.service';
import { Separado, SeparadoRequest, SeparadoService, TipoIdentificacion } from './separado.service';

@Component({
  selector: 'app-separados',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './separados.component.html',
  styleUrl: './separados.component.css',
})
export class SeparadosComponent implements OnInit {
  private service = inject(SeparadoService);
  private productoService = inject(ProductoService);

  separados: Separado[] = [];
  productos: Producto[] = [];
  error = '';
  editandoId: number | null = null;
  form: SeparadoRequest = this.vacio();

  tipos: { valor: TipoIdentificacion; etiqueta: string }[] = [
    { valor: 'CC', etiqueta: 'CC - Cédula de ciudadanía' },
    { valor: 'CE', etiqueta: 'CE - Cédula de extranjería' },
    { valor: 'TI', etiqueta: 'TI - Tarjeta de identidad' },
    { valor: 'NIT', etiqueta: 'NIT' },
    { valor: 'PASAPORTE', etiqueta: 'Pasaporte' },
    { valor: 'PPT', etiqueta: 'PPT - Permiso por protección temporal' },
  ];

  ngOnInit() {
    this.productoService.listar().subscribe({
      next: (p) => (this.productos = p),
      error: () => (this.error = 'No se pudo conectar con el backend'),
    });
    this.cargar();
  }

  private vacio(): SeparadoRequest {
    return {
      productoId: null,
      nombreComprador: '',
      tipoIdentificacion: 'CC',
      identificacion: '',
      direccion: '',
      telefono: '',
      caracteristicas: '',
      abono: 0,
    };
  }

  get productoSeleccionado(): Producto | undefined {
    return this.productos.find((p) => p.id === Number(this.form.productoId));
  }

  get saldo(): number {
    return (this.productoSeleccionado?.valor ?? 0) - (this.form.abono || 0);
  }

  cargar() {
    this.service.listar().subscribe({
      next: (s) => (this.separados = s),
      error: () => (this.error = 'No se pudo conectar con el backend'),
    });
  }

  guardar() {
    const f = this.form;
    if (
      !f.productoId || !f.nombreComprador.trim() || !f.identificacion.trim() ||
      !f.direccion.trim() || !f.telefono.trim() || f.abono == null || f.abono < 0
    ) {
      this.error = 'Completa todos los campos obligatorios';
      return;
    }
    const body = { ...f, productoId: Number(f.productoId) };
    const op =
      this.editandoId !== null
        ? this.service.editar(this.editandoId, body)
        : this.service.crear(body);
    op.subscribe({
      next: () => {
        this.cancelar();
        this.cargar();
      },
      error: (e: HttpErrorResponse) =>
        (this.error = typeof e.error === 'string' && e.error ? e.error : 'No se pudo guardar el separado'),
    });
  }

  editar(s: Separado) {
    this.editandoId = s.id;
    this.form = {
      productoId: s.producto.id ?? null,
      nombreComprador: s.nombreComprador,
      tipoIdentificacion: s.tipoIdentificacion,
      identificacion: s.identificacion,
      direccion: s.direccion,
      telefono: s.telefono,
      caracteristicas: s.caracteristicas ?? '',
      abono: s.abono,
    };
    this.error = '';
  }

  cancelar() {
    this.editandoId = null;
    this.form = this.vacio();
    this.error = '';
  }

  eliminar(s: Separado) {
    if (!confirm(`¿Eliminar el separado de "${s.nombreComprador}"?`)) return;
    this.service.eliminar(s.id).subscribe({
      next: () => this.cargar(),
      error: () => (this.error = 'No se pudo eliminar el separado'),
    });
  }
}
