import { Routes } from '@angular/router';
import { ProductosComponent } from './productos/productos.component';
import { SeparadosComponent } from './separados/separados.component';
import { BuscarSeparadoComponent } from './buscar-separado/buscar-separado.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'productos' },
  { path: 'productos', component: ProductosComponent },
  { path: 'separados', component: SeparadosComponent },
  { path: 'buscar', component: BuscarSeparadoComponent },
];
