import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class VisitasService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  // VISITAS
  listVisita() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportevisitas";
    return this.http.get(URL, { headers: headers });
  }

  listVisitaCommon(id_usuario: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportevisitas/byCommonId/" + id_usuario;
    return this.http.get(URL, { headers: headers });
  }

  listConfig() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportevisitas/config";
    return this.http.get(URL, { headers: headers });
  }

  showVisita(visita_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportevisitas/" + visita_id;
    return this.http.get(URL, { headers: headers });
  }

  storeVisita(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportevisitas";
    return this.http.post(URL, data, { headers: headers });
  }

  editVisita(data: any, visita_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportevisitas/" + visita_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteVisita(visita_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportevisitas/" + visita_id;
    return this.http.delete(URL, { headers: headers });
  }

  //PROVEEDORES
  listProovedor() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteproovedor";
    return this.http.get(URL, { headers: headers });
  }
  showProovedor(proovedor_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteproovedor/" + proovedor_id;
    return this.http.get(URL, { headers: headers });
  }

  storeProovedor(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteproovedor";
    return this.http.post(URL, data, { headers: headers });
  }

  editProovedor(data: any, proovedor_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteproovedor/" + proovedor_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteProovedor(proovedor_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteproovedor/" + proovedor_id;
    return this.http.delete(URL, { headers: headers });
  }


}
