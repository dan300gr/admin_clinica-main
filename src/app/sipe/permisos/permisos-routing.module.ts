import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PermisosComponent } from './permisos.component';
import { AddPermisosComponent } from './add-permisos/add-permisos.component';
import { ListPermisosComponent } from './list-permisos/list-permisos.component';
import { EditPermisosComponent } from './edit-permisos/edit-permisos.component';

const routes: Routes = [{
  path: '',
  component: PermisosComponent,
  children: [
    {
      path: 'add-permisos',
      component: AddPermisosComponent,
      data: { breadcrumb: 'Añadir permisos' }
    },
    {
      path: 'list-permisos',
      component: ListPermisosComponent,
      data: { breadcrumb: 'Lista permisos' }
    },
    {
      path: 'list-permisos/edit-permisos/:id',
      component: EditPermisosComponent,
      data: { breadcrumb: 'Editar permisos' }
    },
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PermisosRoutingModule { }
