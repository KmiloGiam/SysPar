import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type Categoria = 'BICICLETA' | 'REPUESTO';

export interface Producto {
  id?: number;
  nombre: string;
  categoria: Categoria;
  valor: number;
}

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/productos';

  listar(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.url);
  }

  crear(p: Producto): Observable<Producto> {
    return this.http.post<Producto>(this.url, p);
  }

  editar(id: number, p: Producto): Observable<Producto> {
    return this.http.put<Producto>(`${this.url}/${id}`, p);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
