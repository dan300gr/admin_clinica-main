import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmpresasComponent } from './empresas.component';
import { AddEmpresaComponent } from './add-empresa/add-empresa.component';
import { ListEmpresaComponent } from './list-empresa/list-empresa.component';
import { EditEmpresaComponent } from './edit-empresa/edit-empresa.component';
import { ProfileEmpresaComponent } from './profile-empresa/profile-empresa.component';

const routes: Routes = [{
  path: '',
  component: EmpresasComponent,
  children: [
    {
      path: 'add-empresa',
      component: AddEmpresaComponent,
      data: { breadcrumb: 'Añadir empresa' }
    },
    {
      path: 'list-empresa',
      component: ListEmpresaComponent,
      data: { breadcrumb: 'Lista empresas' }
    },
    {
      path: 'list-empresa/edit-empresa/:id',
      component: EditEmpresaComponent,
      data: { breadcrumb: 'Editar empresa' }
    },
    {
      path: 'list-empresa/profile-empresa/:id',
      component: ProfileEmpresaComponent,
      data: { breadcrumb: 'Perfil empresa' }  
    }
  ]
}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EmpresasRoutingModule { }
