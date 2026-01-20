import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class SalaService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  listSala() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesala";
    return this.http.get(URL, { headers: headers });
  }

  listConfig() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesala/config";
    return this.http.get(URL, { headers: headers });
  }

  listcitasbyid(id_usuario: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesala/byCommonId/" + id_usuario;
    return this.http.get(URL, { headers: headers });
  }

  showSala(sala_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesala/" + sala_id;
    return this.http.get(URL, { headers: headers });
  }

  storeSala(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesala";
    return this.http.post(URL, data, { headers: headers });
  }

  editSala(data: any, sala_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesala/" + sala_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteSala(sala_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportesala/" + sala_id;
    return this.http.delete(URL, { headers: headers });
  }

}
