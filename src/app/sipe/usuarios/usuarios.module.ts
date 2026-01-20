import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UsuariosRoutingModule } from './usuarios-routing.module';
import { UsuariosComponent } from './usuarios.component';
import { AddUsuarioComponent } from './add-usuario/add-usuario.component';
import { EditUsuarioComponent } from './edit-usuario/edit-usuario.component';
import { ListUsuarioComponent } from './list-usuario/list-usuario.component';
import { ListDirectivosComponent } from './list-directivos/list-directivos.component';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';


import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { EditDirectivosComponent } from './edit-directivos/edit-directivos.component';
import { ProfileUsuarioComponent } from './profile-usuario/profile-usuario.component';
import { EncuestaUsuarioComponent } from './encuesta-usuario/encuesta-usuario.component';

@NgModule({
  declarations: [
    UsuariosComponent,
    AddUsuarioComponent,
    EditUsuarioComponent,
    ListUsuarioComponent,
    ListDirectivosComponent,
    EditDirectivosComponent,
    ProfileUsuarioComponent,
    EncuestaUsuarioComponent
  ],
  imports: [
    CommonModule,
    UsuariosRoutingModule,
    SharedModule,
    //
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    MatInputModule
  ]
})
export class UsuariosModule { }
