import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class PoliticasService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  listPoliticas() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/politicas";
    return this.http.get(URL, { headers: headers });
  }

   listConfig() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/politicas/config";
    return this.http.get(URL, { headers: headers });
  }

  showPoliticas(politica_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/politicas/" + politica_id;
    return this.http.get(URL, { headers: headers });
  }

  storePoliticas(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/politicas";
    return this.http.post(URL, data, { headers: headers });
  }

  editPoliticas(data: any, politica_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/politicas/" + politica_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deletePoliticas(politica_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/politicas/" + politica_id;
    return this.http.delete(URL, { headers: headers });
  }
}
