import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class SaludService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) {
  }

  listSalud() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesalud";
    return this.http.get(URL, { headers: headers });
  }

  listConfig() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesalud/config";
    return this.http.get(URL, { headers: headers });
  }

  listcitasbyid(id_usuario: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesalud/byCommonId/" + id_usuario;
    return this.http.get(URL, { headers: headers });
  }

  showSalud(salud_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesalud/" + salud_id;
    return this.http.get(URL, { headers: headers });
  }

  storeSalud(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesalud";
    return this.http.post(URL, data, { headers: headers });
  }

  editSalud(data: any, salud_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesalud/" + salud_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteSalud(salud_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesalud/" + salud_id;
    return this.http.delete(URL, { headers: headers });
  }

}
