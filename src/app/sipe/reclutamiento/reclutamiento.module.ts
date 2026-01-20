import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReclutamientoRoutingModule } from './reclutamiento-routing.module';
import { ReclutamientoComponent } from './reclutamiento.component';
import { ListReclutamientoComponent } from './list-reclutamiento/list-reclutamiento.component';
import { AddReclutamientoComponent } from './add-reclutamiento/add-reclutamiento.component';
import { EditReclutamientoComponent } from './edit-reclutamiento/edit-reclutamiento.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    ReclutamientoComponent,
    ListReclutamientoComponent,
    AddReclutamientoComponent,
    EditReclutamientoComponent
  ],
  imports: [
    CommonModule,
    ReclutamientoRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
  ]
})
export class ReclutamientoModule { }
