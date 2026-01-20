import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ComunicadosComponent } from './comunicados.component';
import { AddComunicadoComponent } from './add-comunicado/add-comunicado.component';
import { ListComunicadoComponent } from './list-comunicado/list-comunicado.component';
import { EditComunicadoComponent } from './edit-comunicado/edit-comunicado.component';

const routes: Routes = [
  {
    path: '',
    component: ComunicadosComponent,
    children: [
      {
        path: 'add-comunicado',
        component: AddComunicadoComponent,
        data: { breadcrumb: 'Añadir comunicado' }
      },
      {
        path: 'list-comunicado',
        component: ListComunicadoComponent,
        data: { breadcrumb: 'Lista comunicados' }
      },
      {
        path: 'list-comunicado/edit-comunicado/:id',
        component: EditComunicadoComponent,
        data: { breadcrumb: 'Editar comunicado' }
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ComunicadosRoutingModule { }
