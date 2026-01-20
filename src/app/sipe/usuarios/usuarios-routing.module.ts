import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UsuariosComponent } from './usuarios.component';
import { AddUsuarioComponent } from './add-usuario/add-usuario.component';
import { ListUsuarioComponent } from './list-usuario/list-usuario.component';
import { EditUsuarioComponent } from './edit-usuario/edit-usuario.component';
import { ListDirectivosComponent } from './list-directivos/list-directivos.component';
import { EditDirectivosComponent } from './edit-directivos/edit-directivos.component';
import { ProfileUsuarioComponent } from './profile-usuario/profile-usuario.component';

import { EncuestaUsuarioComponent } from './encuesta-usuario/encuesta-usuario.component';

const routes: Routes = [{
  path: '',
  component: UsuariosComponent,
  children: [
    {
      path: 'add-usuarios',
      component: AddUsuarioComponent,
      data: { breadcrumb: 'Añadir usuario' }
    },
    {
      path: 'list-usuarios',
      component: ListUsuarioComponent,
      data: { breadcrumb: 'Lista usuarios' }
    },
    {
      path: 'list-directivos',
      component: ListDirectivosComponent,
      data: { breadcrumb: 'Lista directivos' }
    },
    {
      path: 'list-usuarios/edit-usuarios/:id',
      component: EditUsuarioComponent,
      data: { breadcrumb: 'Editar usuario' }
    },
    {
      path: 'list-directivos/edit-directivo/:id',
      component: EditDirectivosComponent,
      data: { breadcrumb: 'Editar directivo' }
    },
    {
      path: 'list-usuarios/profile-usuarios/:id',
      component: ProfileUsuarioComponent,
      data: { breadcrumb: 'Perfil usuario' }
    },
    {
      path: 'encuesta-usuario',
      component: EncuestaUsuarioComponent,
      data: { breadcrumb: 'Encuesta de renovación' }
    },
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UsuariosRoutingModule { }
