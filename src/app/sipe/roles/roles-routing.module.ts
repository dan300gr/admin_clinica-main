import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RolesComponent } from './roles.component';
import { AddRoleUserComponent } from './add-role-user/add-role-user.component';
import { ListRoleUserComponent } from './list-role-user/list-role-user.component';
import { EditRoleUserComponent } from './edit-role-user/edit-role-user.component';

const routes: Routes = [
  {
    path: '',
    component: RolesComponent,
    children: [
      {
        path: 'registro',
        component: AddRoleUserComponent,
        data: { breadcrumb: 'Registro' }
      },
      {
        path: 'listado',
        component: ListRoleUserComponent,
        data: { breadcrumb: 'Listado' }
      },
      {
        path: 'listado/editar/:id',
        component: EditRoleUserComponent,
        data: { breadcrumb: 'Editar' }
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RolesRoutingModule { }
