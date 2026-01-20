import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { QuejasComponent } from './quejas.component';
import { AddQuejasComponent } from './add-quejas/add-quejas.component';
import { ListQuejasComponent } from './list-quejas/list-quejas.component';
import { EditQuejasComponent } from './edit-quejas/edit-quejas.component';

const routes: Routes = [
  {
      path: '',
      component: QuejasComponent,
      children: [
        {
          path: 'add-quejas',
          component: AddQuejasComponent,
          data: { breadcrumb: 'Añadir quejas' }
        },
        {
          path: 'list-quejas',
          component: ListQuejasComponent,
          data: { breadcrumb: 'Lista quejas' }
        },
        {
          path: 'list-quejas/edit-quejas/:id',
          component: EditQuejasComponent,
          data: { breadcrumb: 'Editar quejas' }
        },
      ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class QuejasRoutingModule { }
