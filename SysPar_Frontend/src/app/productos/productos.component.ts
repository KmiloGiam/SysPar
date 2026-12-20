import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MilesDirective } from '../shared/miles.directive';
import { Categoria, Producto, ProductoService } from './producto.service';

interface ProductoForm {
  nombre: string;
  categoria: Categoria;
  valor: number | null;
}

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, MilesDirective],
  templateUrl: './productos.component.html',
  styleUrl: './productos.component.css',
})
export class ProductosComponent implements OnInit {
  private service = inject(ProductoService);

  productos: Producto[] = [];
  busqueda = '';
  pagina = 1;
  readonly tamanoPagina = 9;
  error = '';

  form: ProductoForm = this.vacio();
  editandoId: number | null = null;
  editForm: ProductoForm = this.vacio();

  categorias: { valor: Categoria; etiqueta: string }[] = [
    { valor: 'BICICLETA', etiqueta: 'Bicicleta' },
    { valor: 'REPUESTO', etiqueta: 'Repuesto' },
  ];

  ngOnInit() {
    this.cargar();
  }

  private vacio(): ProductoForm {
    return { nombre: '', categoria: 'BICICLETA', valor: null };
  }

  get productosFiltrados(): Producto[] {
    const q = this.busqueda.trim().toLowerCase();
    if (!q) return this.productos;
    return this.productos.filter((p) => p.nombre.toLowerCase().includes(q));
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.productosFiltrados.length / this.tamanoPagina));
  }

  get productosPaginados(): Producto[] {
    const inicio = (this.pagina - 1) * this.tamanoPagina;
    return this.productosFiltrados.slice(inicio, inicio + this.tamanoPagina);
  }

  alBuscar() {
    this.pagina = 1;
  }

  cambiarPagina(delta: number) {
    const nueva = this.pagina + delta;
    if (nueva >= 1 && nueva <= this.totalPaginas) {
      this.pagina = nueva;
    }
  }

  cargar() {
    this.service.listar().subscribe({
      next: (p) => {
        this.productos = p;
        if (this.pagina > this.totalPaginas) {
          this.pagina = this.totalPaginas;
        }
        this.error = '';
      },
      error: () => (this.error = 'No se pudo conectar con el backend'),
    });
  }

  crear() {
    if (!this.form.nombre.trim() || this.form.valor == null || this.form.valor < 0) {
      this.error = 'Completa el nombre y un valor válido';
      return;
    }
    const payload: Producto = {
      nombre: this.form.nombre.trim(),
      categoria: this.form.categoria,
      valor: this.form.valor,
    };
    this.service.crear(payload).subscribe({
      next: () => {
        this.form = { nombre: '', categoria: this.form.categoria, valor: null };
        this.error = '';
        this.cargar();
      },
      error: () => (this.error = 'No se pudo guardar el producto'),
    });
  }

  editar(p: Producto) {
    this.editandoId = p.id ?? null;
    this.editForm = { nombre: p.nombre, categoria: p.categoria, valor: p.valor };
    this.error = '';
  }

  guardarEdicion(p: Producto) {
    if (p.id == null) return;
    if (!this.editForm.nombre.trim() || this.editForm.valor == null || this.editForm.valor < 0) {
      this.error = 'Completa el nombre y un valor válido';
      return;
    }
    const payload: Producto = {
      nombre: this.editForm.nombre.trim(),
      categoria: this.editForm.categoria,
      valor: this.editForm.valor,
    };
    this.service.editar(p.id, payload).subscribe({
      next: () => {
        this.cancelarEdicion();
        this.cargar();
      },
      error: () => (this.error = 'No se pudo actualizar el producto'),
    });
  }

  cancelarEdicion() {
    this.editandoId = null;
    this.editForm = this.vacio();
    this.error = '';
  }

  eliminar(p: Producto) {
    if (p.id == null || !confirm(`¿Eliminar "${p.nombre}"?`)) return;
    this.service.eliminar(p.id).subscribe({
      next: () => this.cargar(),
      error: (e: HttpErrorResponse) =>
        (this.error = e.status === 409 && typeof e.error === 'string' ? e.error : 'No se pudo eliminar el producto'),
    });
  }
}
