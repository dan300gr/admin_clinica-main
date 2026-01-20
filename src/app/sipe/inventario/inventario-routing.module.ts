import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { InventarioComponent } from './inventario.component';
import { AddInventarioComponent } from './add-inventario/add-inventario.component';
import { ListInventarioComponent } from './list-inventario/list-inventario.component';
import { EditInventarioComponent } from './edit-inventario/edit-inventario.component';
import { InventarioGeneralComponent } from './inventario-general/inventario-general.component';
import { AddResguardoComponent } from './add-resguardo/add-resguardo.component';
import { ListResguardoComponent } from './list-resguardo/list-resguardo.component';
import { EditBodegaComponent } from './edit-bodega/edit-bodega.component';
import { EditRequestComponent } from './edit-request/edit-request.component';

const routes: Routes = [{
  path: '',
  component: InventarioComponent,
  children: [
    {
      path: 'add-inventario',
      component: AddInventarioComponent,
      data: { breadcrumb: 'Añadir inventario' }
    },
    {
      path: 'list-inventario',
      loadChildren: () =>
        import('./list-inventario/list-inventario.module').then((m) => m.ListInventarioModule),
    },
    {
      path: 'list-inventario/edit-inventario/:id',
      component: EditInventarioComponent,
      data: { breadcrumb: 'Editar inventario' }
    },
    {
      path: 'inventario-general',
      component: InventarioGeneralComponent,
      data: { breadcrumb: 'Inventario general' }
    },
    {
      path: 'inventario-general/edit-bodega/:id',
      component: EditBodegaComponent,
      data: { breadcrumb: 'Editar bodega' }
    },

    {
      path: 'add-resguardo',
      component: AddResguardoComponent,
      data: { breadcrumb: 'Añadir resguardo' }
    },
    
    {
      path: 'list-resguardo',
      component: ListResguardoComponent,
      data: { breadcrumb: 'Lista resguardo' }
    },
    {
      path: 'list-resguardo/edit-request/:id',
      component: EditRequestComponent,
      data: { breadcrumb: 'Editar solicitud' }
    },
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class InventarioRoutingModule { }
