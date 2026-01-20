import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
@Injectable({
  providedIn: 'root'
})
export class ComunicadosService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  listComunicados(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/reportecomunicado";
    return this.http.get(URL,{headers: headers});
  }

  showComunicados(comunicado_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportecomunicado/"+comunicado_id;
    return this.http.get(URL,{headers: headers});
  }

  storeComunicados(data:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportecomunicado";
    return this.http.post(URL,data,{headers: headers});
  }

  editComunicados(data:any,comunicado_id:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportecomunicado/"+comunicado_id;
    return this.http.post(URL,data,{headers: headers});
  }

  deleteComunicados(comunicado_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportecomunicado/"+comunicado_id;
    return this.http.delete(URL,{headers: headers});
  }

}
