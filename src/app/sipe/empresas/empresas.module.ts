import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EmpresasRoutingModule } from './empresas-routing.module';
import { EmpresasComponent } from './empresas.component';
import { AddEmpresaComponent } from './add-empresa/add-empresa.component';
import { ListEmpresaComponent } from './list-empresa/list-empresa.component';
import { EditEmpresaComponent } from './edit-empresa/edit-empresa.component';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { ProfileEmpresaComponent } from './profile-empresa/profile-empresa.component';


@NgModule({
  declarations: [
    EmpresasComponent,
    AddEmpresaComponent,
    ListEmpresaComponent,
    EditEmpresaComponent,
    ProfileEmpresaComponent
  ],
  imports: [
    CommonModule,
    EmpresasRoutingModule,
    SharedModule,
    //
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule
  ]
})
export class EmpresasModule { }
