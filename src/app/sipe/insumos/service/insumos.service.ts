import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class InsumosService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  listExtraccion() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteextraccion";
    return this.http.get(URL, { headers: headers });
  }

  listExtraccionCommon(id_usuario: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteextraccion/byCommonId/" + id_usuario;
    return this.http.get(URL, { headers: headers });
  }

  listConfig() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteextraccion/config";
    return this.http.get(URL, { headers: headers });
  }

  showExtraccion(insumo_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteextraccion/" + insumo_id;
    return this.http.get(URL, { headers: headers });
  }

  storeExtraccion(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteextraccion";
    return this.http.post(URL, data, { headers: headers });
  }

  editExtraccion(data: any, insumo_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteextraccion/" + insumo_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteExtraccion(insumo_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteextraccion/" + insumo_id;
    return this.http.delete(URL, { headers: headers });
  }

}
