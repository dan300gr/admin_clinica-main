import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MantenimientoRoutingModule } from './mantenimiento-routing.module';
import { AddMantenimientoComponent } from './add-mantenimiento/add-mantenimiento.component';
import { EditMantenimientoComponent } from './edit-mantenimiento/edit-mantenimiento.component';
import { ListMantenimientoComponent } from './list-mantenimiento/list-mantenimiento.component';
import { MantenimientoComponent } from './mantenimiento.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    AddMantenimientoComponent,
    EditMantenimientoComponent,
    ListMantenimientoComponent,
    MantenimientoComponent
  ],
  imports: [
    CommonModule,
    MantenimientoRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
  ]
})
export class MantenimientoModule { }
