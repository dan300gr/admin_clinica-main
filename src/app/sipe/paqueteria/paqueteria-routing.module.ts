import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { PaqueteriaComponent } from './paqueteria.component';
import { AddPaqueteriaComponent } from './add-paqueteria/add-paqueteria.component';
import { ListPaqueteriaComponent } from './list-paqueteria/list-paqueteria.component';
import { EditPaqueteriaComponent } from './edit-paqueteria/edit-paqueteria.component';

const routes: Routes = [
  {
      path: '',
      component: PaqueteriaComponent,
      children: [
        {
          path: 'add-paqueteria',
          component: AddPaqueteriaComponent,
          data: { breadcrumb: 'Añadir paquetería' }
        },
        {
          path: 'list-paqueteria',
          component: ListPaqueteriaComponent,
          data: { breadcrumb: 'Lista paquetería' }
        },
        {
          path: 'list-paqueteria/edit-paqueteria/:id',
          component: EditPaqueteriaComponent,
          data: { breadcrumb: 'Editar paquetería' }
        },
      ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PaqueteriaRoutingModule { }
