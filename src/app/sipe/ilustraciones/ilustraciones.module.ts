import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IlustracionesRoutingModule } from './ilustraciones-routing.module';
import { IlustracionesComponent } from './ilustraciones.component';
import { AddIlustracionesComponent } from './add-ilustraciones/add-ilustraciones.component';
import { EditIlustracionesComponent } from './edit-ilustraciones/edit-ilustraciones.component';
import { ListIlustracionesComponent } from './list-ilustraciones/list-ilustraciones.component';
import { TableIlustracionesComponent } from './table-ilustraciones/table-ilustraciones.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    IlustracionesComponent,
    AddIlustracionesComponent,
    EditIlustracionesComponent,
    ListIlustracionesComponent,
    TableIlustracionesComponent
  ],
  imports: [
    CommonModule,
    IlustracionesRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
  ]
})
export class IlustracionesModule { }
