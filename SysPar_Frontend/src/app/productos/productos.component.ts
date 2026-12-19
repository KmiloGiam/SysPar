import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Categoria, Producto, ProductoService } from './producto.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './productos.component.html',
  styleUrl: './productos.component.css',
})
export class ProductosComponent implements OnInit {
  private service = inject(ProductoService);

  productos: Producto[] = [];
  error = '';
  editandoId: number | null = null;
  form: Producto = this.vacio();
  categorias: { valor: Categoria; etiqueta: string }[] = [
    { valor: 'BICICLETA', etiqueta: 'Bicicleta' },
    { valor: 'REPUESTO', etiqueta: 'Repuesto' },
  ];

  ngOnInit() {
    this.cargar();
  }

  private vacio(): Producto {
    return { nombre: '', categoria: 'BICICLETA', valor: 0 };
  }

  cargar() {
    this.service.listar().subscribe({
      next: (p) => {
        this.productos = p;
        this.error = '';
      },
      error: () => (this.error = 'No se pudo conectar con el backend'),
    });
  }

  guardar() {
    if (!this.form.nombre.trim() || this.form.valor == null || this.form.valor < 0) {
      this.error = 'Completa el nombre y un valor válido';
      return;
    }
    const op =
      this.editandoId !== null
        ? this.service.editar(this.editandoId, this.form)
        : this.service.crear(this.form);
    op.subscribe({
      next: () => {
        this.cancelar();
        this.cargar();
      },
      error: () => (this.error = 'No se pudo guardar el producto'),
    });
  }

  editar(p: Producto) {
    this.editandoId = p.id ?? null;
    this.form = { ...p };
    this.error = '';
  }

  cancelar() {
    this.editandoId = null;
    this.form = this.vacio();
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
