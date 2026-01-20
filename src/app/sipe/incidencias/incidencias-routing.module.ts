import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IncidenciasComponent } from './incidencias.component';
import { ListIncidenciasComponent } from './list-incidencias/list-incidencias.component';

const routes: Routes = [
  {
    path: '',
    component: IncidenciasComponent,
    children: [
      {
        path: 'list-incidencia', 
        component: ListIncidenciasComponent,
        data: { breadcrumb: 'Lista incidencias' }
      },
 
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IncidenciasRoutingModule { }
