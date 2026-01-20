import { Component } from '@angular/core';

@Component({
  selector: 'app-has-permiso',
  templateUrl: './has-permiso.component.html',
  styleUrls: ['./has-permiso.component.scss']
})
export class HasPermisoComponent {

  // public user: any;

  // constructor(public IlustrcionServices: IlustracionesService,) {

  // }

  // ngOnInit(): void {
  //   this.user = this.IlustrcionServices.authservice.user;
  // }

  isPermision(permission: string, user: any) {
    return (user.roles.includes('Super-Admin')) || (user.permissions.includes(permission)) ? true : false;
  }
}
