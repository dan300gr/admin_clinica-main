import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IlustracionesComponent } from './ilustraciones.component';
import { AddIlustracionesComponent } from './add-ilustraciones/add-ilustraciones.component';
import { ListIlustracionesComponent } from './list-ilustraciones/list-ilustraciones.component';
import { EditIlustracionesComponent } from './edit-ilustraciones/edit-ilustraciones.component';

const routes: Routes = [
  {
    path: '',
    component: IlustracionesComponent,
    children: [
      {
        path: 'add-ilustraciones',
        component: AddIlustracionesComponent,
        data: { breadcrumb: 'Añadir ilustración' }
      },
      {
        path: 'list-ilustraciones',
        component: ListIlustracionesComponent,
        data: { breadcrumb: 'Lista solicitudes' }
      },
      {
        path: 'list-ilustraciones/edit-ilustraciones/:id',
        component: EditIlustracionesComponent,
        data: { breadcrumb: 'Editar ilustración' }
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IlustracionesRoutingModule { }
