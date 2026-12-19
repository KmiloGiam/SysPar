import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto } from '../productos/producto.service';

export type TipoIdentificacion = 'CC' | 'CE' | 'TI' | 'NIT' | 'PASAPORTE' | 'PPT';

export interface SeparadoRequest {
  productoId: number | null;
  nombreComprador: string;
  tipoIdentificacion: TipoIdentificacion;
  identificacion: string;
  direccion: string;
  telefono: string;
  caracteristicas: string;
  abono: number;
}

export interface Separado extends Omit<SeparadoRequest, 'productoId'> {
  id: number;
  producto: Producto;
  valorTotal: number;
  fecha: string;
}

@Injectable({ providedIn: 'root' })
export class SeparadoService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/separados';

  listar(): Observable<Separado[]> {
    return this.http.get<Separado[]>(this.url);
  }

  crear(s: SeparadoRequest): Observable<Separado> {
    return this.http.post<Separado>(this.url, s);
  }

  editar(id: number, s: SeparadoRequest): Observable<Separado> {
    return this.http.put<Separado>(`${this.url}/${id}`, s);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
