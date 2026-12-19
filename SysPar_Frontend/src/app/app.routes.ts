import { Routes } from '@angular/router';
import { ProductosComponent } from './productos/productos.component';
import { SeparadosComponent } from './separados/separados.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'productos' },
  { path: 'productos', component: ProductosComponent },
  { path: 'separados', component: SeparadosComponent },
];
