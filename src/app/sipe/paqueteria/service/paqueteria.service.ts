import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class PaqueteriaService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }
  
  listPaqueteria() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepaqueteria";
    return this.http.get(URL, { headers: headers });
  }

  listPaqueteriaCommon(id_usuario: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepaqueteria/byCommonId/" + id_usuario;
    return this.http.get(URL, { headers: headers });
  }

  listConfig() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepaqueteria/config";
    return this.http.get(URL, { headers: headers });
  }

  showPaqueteria(paqueteria_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepaqueteria/" + paqueteria_id;
    return this.http.get(URL, { headers: headers });
  }

  storePaqueteria(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepaqueteria";
    return this.http.post(URL, data, { headers: headers });
  }

  editPaqueteria(data: any, paqueteria_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepaqueteria/" + paqueteria_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deletePaqueteria(paqueteria_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepaqueteria/" + paqueteria_id;
    return this.http.delete(URL, { headers: headers });
  }

  guia(data: any, sala_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportepaqueteria/archivo/" + sala_id;
    return this.http.post(URL, data, { headers: headers });
  }
}
