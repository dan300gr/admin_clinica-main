import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SalaComponent } from './sala.component';
import { AddSalaVisitasComponent } from './add-sala-visitas/add-sala-visitas.component';
import { ListSalaComponent } from './list-sala/list-sala.component';
import { EditSalaComponent } from './edit-sala/edit-sala.component';

const routes: Routes = [
    {
      path: '',
      component: SalaComponent,
      children: [
        {
          path: 'add-sala',
          component: AddSalaVisitasComponent,
          data: {breadcrumb: "Añadir reunión"}
        },
        {
          path: 'list-sala',
          component: ListSalaComponent,
          data: {breadcrumb: "Reuniones programadas"}
        },
        {
          path: 'add-sala/edit-sala/:id',
          component: EditSalaComponent,
          data: {breadcrumb: "Editar reunión"}
        },
      ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SalaRoutingModule { }
