import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PoliticasRoutingModule } from './politicas-routing.module';
import { PoliticasComponent } from './politicas.component';
import { EditPoliticasComponent } from './edit-politicas/edit-politicas.component';
import { AddPoliticasComponent } from './add-politicas/add-politicas.component';
import { ListPoliticasComponent } from './list-politicas/list-politicas.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    PoliticasComponent,
    EditPoliticasComponent,
    AddPoliticasComponent,
    ListPoliticasComponent
  ],
  imports: [
    CommonModule,
    PoliticasRoutingModule,
    // 
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
  ]
})
export class PoliticasModule { }
