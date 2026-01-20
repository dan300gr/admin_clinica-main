import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ServehicularComponent } from './servehicular.component';
import { AddServehicularComponent } from './add-servehicular/add-servehicular.component';
import { ListServehicularComponent } from './list-servehicular/list-servehicular.component';
import { EditServehicularComponent } from './edit-servehicular/edit-servehicular.component';
import { ListServiciosComponent } from './list-servicios/list-servicios.component';

const routes: Routes = [{
  path: '',
  component: ServehicularComponent,
  children: [
    {
      path: 'add-servehicular',
      component: AddServehicularComponent,
      data: { breadcrumb: 'Añadir vehiculo' }
    },
    {
      path: 'list-servehicular',
      component: ListServehicularComponent,
      data: { breadcrumb: 'Lista vehículos' }
    },
    {
      path: 'list-servehicular/edit-servehicular/:id',
      component: EditServehicularComponent,
      data: { breadcrumb: 'Editar vehículo' }
    },
    {
      path: 'list-servicios',
      component: ListServiciosComponent,
      data: { breadcrumb: 'Servicios' }
    },
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ServehicularRoutingModule { }
