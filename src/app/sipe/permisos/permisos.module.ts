import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PermisosRoutingModule } from './permisos-routing.module';
import { PermisosComponent } from './permisos.component';
import { AddPermisosComponent } from './add-permisos/add-permisos.component';
import { EditPermisosComponent } from './edit-permisos/edit-permisos.component';
import { ListPermisosComponent } from './list-permisos/list-permisos.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    PermisosComponent,
    AddPermisosComponent,
    EditPermisosComponent,
    ListPermisosComponent
  ],
  imports: [
    CommonModule,
    PermisosRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
  ]
})
export class PermisosModule { }
