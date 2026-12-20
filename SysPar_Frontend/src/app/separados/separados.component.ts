import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MilesDirective } from '../shared/miles.directive';
import { Producto, ProductoService } from '../productos/producto.service';
import { Separado, SeparadoItem, SeparadoService, TipoIdentificacion } from './separado.service';

@Component({
  selector: 'app-separados',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe, MilesDirective],
  templateUrl: './separados.component.html',
  styleUrl: './separados.component.css',
})
export class SeparadosComponent implements OnInit {
  private service = inject(SeparadoService);
  private productoService = inject(ProductoService);

  separados: Separado[] = [];
  productos: Producto[] = [];
  busquedaProducto = '';
  carrito: SeparadoItem[] = [];
  error = '';
  editandoId: number | null = null;
  form = this.vacio();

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

  private vacio() {
    return {
      nombreComprador: '',
      tipoIdentificacion: 'CC' as TipoIdentificacion,
      identificacion: '',
      direccion: '',
      telefono: '',
      caracteristicas: '',
      abono: null as number | null,
    };
  }

  get productosFiltrados(): Producto[] {
    const q = this.busquedaProducto.trim().toLowerCase();
    if (!q) return [];
    return this.productos.filter((p) => p.nombre.toLowerCase().includes(q)).slice(0, 3);
  }

  agregarAlCarrito(p: Producto) {
    if (p.id == null) return;
    const existente = this.carrito.find((i) => i.producto.id === p.id);
    if (existente) {
      existente.cantidad += 1;
    } else {
      this.carrito.push({ producto: p, cantidad: 1, valorUnitario: p.valor });
    }
    this.busquedaProducto = '';
    this.error = '';
  }

  cambiarCantidad(item: SeparadoItem, delta: number) {
    const nueva = item.cantidad + delta;
    if (nueva <= 0) {
      this.quitarDelCarrito(item);
      return;
    }
    item.cantidad = nueva;
  }

  quitarDelCarrito(item: SeparadoItem) {
    this.carrito = this.carrito.filter((i) => i.producto.id !== item.producto.id);
  }

  get valorTotal(): number {
    return this.carrito.reduce((acc, i) => acc + i.valorUnitario * i.cantidad, 0);
  }

  get saldo(): number {
    return this.valorTotal - (this.form.abono || 0);
  }

  get ultimoSeparado(): Separado | null {
    return this.separados.reduce<Separado | null>((ult, s) => (!ult || s.id > ult.id ? s : ult), null);
  }

  cargar() {
    this.service.listar().subscribe({
      next: (s) => (this.separados = s),
      error: () => (this.error = 'No se pudo conectar con el backend'),
    });
  }

  guardar() {
    const f = this.form;
    if (this.carrito.length === 0) {
      this.error = 'Añade al menos un producto al carrito';
      return;
    }
    if (
      !f.nombreComprador.trim() || !f.identificacion.trim() ||
      !f.direccion.trim() || !f.telefono.trim() || (f.abono != null && f.abono < 0)
    ) {
      this.error = 'Completa todos los campos obligatorios';
      return;
    }
    const body = {
      ...f,
      abono: f.abono ?? 0,
      items: this.carrito.map((i) => ({ productoId: i.producto.id!, cantidad: i.cantidad })),
    };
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
    this.carrito = s.items.map((i) => ({ ...i }));
    this.form = {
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
    this.carrito = [];
    this.busquedaProducto = '';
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
