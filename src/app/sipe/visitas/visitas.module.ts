import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { VisitasRoutingModule } from './visitas-routing.module';
import { AddVisitasComponent } from './add-visitas/add-visitas.component';
import { EditVisitasComponent } from './edit-visitas/edit-visitas.component';
import { ListVisitasComponent } from './list-visitas/list-visitas.component';
import { VisitasComponent } from './visitas.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { AddProovedorComponent } from './add-proovedor/add-proovedor.component';
import { SalaModule } from '../sala/sala.module';
import { EditProovedorComponent } from './edit-proovedor/edit-proovedor.component';

@NgModule({
  declarations: [
    AddVisitasComponent,
    EditVisitasComponent,
    ListVisitasComponent,
    VisitasComponent,
    AddProovedorComponent,
    EditProovedorComponent
  ],
  imports: [
    CommonModule,
    VisitasRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
    SalaModule,
  ],
  exports: [
    VisitasComponent,
    AddVisitasComponent,
    EditVisitasComponent,
    ListVisitasComponent,
  ]
})
export class VisitasModule { }
