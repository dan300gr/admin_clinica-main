import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VisitasComponent } from './visitas.component';
import { AddVisitasComponent } from './add-visitas/add-visitas.component';
import { ListVisitasComponent } from './list-visitas/list-visitas.component';
import { EditVisitasComponent } from './edit-visitas/edit-visitas.component';
import { AddProovedorComponent } from './add-proovedor/add-proovedor.component';
import { EditProovedorComponent } from './edit-proovedor/edit-proovedor.component';

const routes: Routes = [{
  path: '',
  component: VisitasComponent,
  children: [
    {
      path: 'add-visitas',
      component: AddVisitasComponent,
      data: {breadcrumb: 'Añadir visitas'}
    },
    {
      path: 'list-visitas',
      component: ListVisitasComponent,
      data: {breadcrumb: 'Lista visitas'}
    },
    {
      path: 'list-visitas/edit-visitas/:id',
      component: EditVisitasComponent,
      data: {breadcrumb: 'Editar visitas'}
    },

    {
      path: 'proovedores',
      component: AddProovedorComponent,
      data: {breadcrumb: 'Añadir proveedores'}
    },

    {
      path: 'proovedores/edit-proovedores/:id',
      component: EditProovedorComponent,
      data: {breadcrumb: 'Editar proveedores'}
    },
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VisitasRoutingModule { }
