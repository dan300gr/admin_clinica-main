import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MantenimientoComponent } from './mantenimiento.component';
import { AddMantenimientoComponent } from './add-mantenimiento/add-mantenimiento.component';
import { ListMantenimientoComponent } from './list-mantenimiento/list-mantenimiento.component';
import { EditMantenimientoComponent } from './edit-mantenimiento/edit-mantenimiento.component';

const routes: Routes = [{
  path: '',
  component: MantenimientoComponent,
  children: [
    {
      path: 'add-mantenimiento',
      component: AddMantenimientoComponent,
      data: { breadcrumb: 'Añadir mantenimiento' }
    },
    {
      path: 'list-mantenimiento',
      component: ListMantenimientoComponent,
      data: { breadcrumb: 'Lista mantenimiento' }
    },
    {
      path: 'list-mantenimiento/edit-mantenimiento/:id',
      component: EditMantenimientoComponent,
      data: { breadcrumb: 'Editar mantenimiento' }
    },
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MantenimientoRoutingModule { }
