import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto } from '../productos/producto.service';

export type TipoIdentificacion = 'CC' | 'CE' | 'TI' | 'NIT' | 'PASAPORTE' | 'PPT';

export interface SeparadoItemRequest {
  productoId: number;
  cantidad: number;
}

export interface SeparadoItem {
  id?: number;
  producto: Producto;
  cantidad: number;
  valorUnitario: number;
}

export interface SeparadoRequest {
  items: SeparadoItemRequest[];
  nombreComprador: string;
  tipoIdentificacion: TipoIdentificacion;
  identificacion: string;
  direccion: string;
  telefono: string;
  caracteristicas: string;
  abono: number | null;
}

export interface Abono {
  id: number;
  monto: number;
  fecha: string;
  nota: string | null;
}

export interface Separado extends Omit<SeparadoRequest, 'items' | 'abono'> {
  id: number;
  items: SeparadoItem[];
  abono: number;
  abonos: Abono[];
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

  buscar(q: string): Observable<Separado[]> {
    return this.http.get<Separado[]>(`${this.url}/buscar`, { params: { q } });
  }

  abonar(id: number, monto: number, nota: string): Observable<Separado> {
    return this.http.post<Separado>(`${this.url}/${id}/abonos`, { monto, nota });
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
