import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class PermisosService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  listPermiso() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepermiso";
    return this.http.get(URL, { headers: headers });
  }

  listPermisoCommon(id_usuario: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepermiso/byCommonId/" + id_usuario;
    return this.http.get(URL, { headers: headers });
  }

  listConfig() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepermiso/config";
    return this.http.get(URL, { headers: headers });
  }

  showPermiso(permiso_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepermiso/" + permiso_id;
    return this.http.get(URL, { headers: headers });
  }

  storePermiso(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepermiso";
    return this.http.post(URL, data, { headers: headers });
  }

  editPermiso(data: any, permiso_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepermiso/" + permiso_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deletePermiso(permiso_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepermiso/" + permiso_id;
    return this.http.delete(URL, { headers: headers });
  }
}
