import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class IncidenciasService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService) { }
    listIncidencia(){
      let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
      let URL = URL_SERVICIOS+"/incidencias";
      return this.http.get(URL,{headers: headers});
    }

      listIncidenciaCommon(id_usuario: string){
        let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
        let URL = URL_SERVICIOS+"/incidencias/byCommonId/" + id_usuario;
        return this.http.get(URL,{headers: headers});
      }

    // showIncidencia(incidencia_id:string){
    //   let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    //   let URL = URL_SERVICIOS+"/incidencias/"+incidencia_id;
    //   return this.http.get(URL,{headers: headers});
    // }

    // storeIncidencia(data:any){
    //   let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    //   let URL = URL_SERVICIOS+"/incidencias";
    //   return this.http.post(URL,data,{headers: headers});
    // }

    editIncidencia(data:any,incidencia_id:any){
      let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
      let URL = URL_SERVICIOS+"/incidencias/"+incidencia_id;
      return this.http.post(URL,data,{headers: headers});
    }

    deleteIncidencia(incidencia_id:string){
      let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
      let URL = URL_SERVICIOS+"/incidencias/"+incidencia_id;
      return this.http.delete(URL,{headers: headers});
    }
}
