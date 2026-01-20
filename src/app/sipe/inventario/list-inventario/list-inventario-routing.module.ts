import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListInventarioComponent } from './list-inventario.component';
import { ListInsumosComponent } from './list-insumos/list-insumos.component';
import { ListMobiliarioComponent } from './list-mobiliario/list-mobiliario.component';
import { ListComputoComponent } from './list-computo/list-computo.component';
import { ListArchivoComponent } from './list-archivo/list-archivo.component';
// import { InventarioComponent } from '../inventario.component';

const routes: Routes = [
{
    path: '',
    component: ListInventarioComponent,
    children: [
      {
        path: 'insumo',
        component: ListInsumosComponent,
        data: { breadcrumb: 'Insumos' }
      },
      {
        path: 'mobiliario',
        component: ListMobiliarioComponent,
        data: { breadcrumb: 'Mobiliario' }
      },
      {
        path: 'computo',
        component: ListComputoComponent,
        data: { breadcrumb: 'Cómputo' }
      },
      {
        path: 'archivo',
        component: ListArchivoComponent,
        data: { breadcrumb: 'Archivo' }
      },
    ]
}]


@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
  })
  export class ListInventarioRoutingModule { }
