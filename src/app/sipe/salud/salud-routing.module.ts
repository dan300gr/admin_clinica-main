import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SaludComponent } from './salud.component';
import { AddSaludComponent } from './add-salud/add-salud.component';
import { ListSaludComponent } from './list-salud/list-salud.component';
import { EditSaludComponent } from './edit-salud/edit-salud.component';

const routes: Routes = [
  {
    path: '',
    component: SaludComponent,
    children: [
      {
        path: 'add-salud',
        component: AddSaludComponent,
        data: { breadcrumb: 'Añadir salud' }
      },
      {
        path: 'list-salud',
        component: ListSaludComponent,
        data: { breadcrumb: 'Lista salud' }
      },
      {
        path: 'add-salud/edit-salud/:id',
        component: EditSaludComponent,
        data: { breadcrumb: 'Editar salud' }
      },
    ]
  }


];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SaludRoutingModule { }
