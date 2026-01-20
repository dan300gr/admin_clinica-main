import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PoliticasComponent } from './politicas.component';
import { AddPoliticasComponent } from './add-politicas/add-politicas.component';
import { ListPoliticasComponent } from './list-politicas/list-politicas.component';
import { EditPoliticasComponent } from './edit-politicas/edit-politicas.component';

const routes: Routes = [
  {
    path: '',
    component: PoliticasComponent,
    children: [
      {
        path: 'add-politicas',
        component: AddPoliticasComponent,
        data: { breadcrumb: 'Añadir politicas' }
      },
      {
        path: 'list-politicas',
        component: ListPoliticasComponent,
        data: { breadcrumb: 'Lista politicas' }
      },
      {
        path: 'list-politicas/edit-politica/:id',
        component: EditPoliticasComponent,
        data: { breadcrumb: 'Editar politicas' }
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PoliticasRoutingModule { }
