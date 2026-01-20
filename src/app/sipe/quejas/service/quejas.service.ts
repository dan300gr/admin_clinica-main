import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
@Injectable({
  providedIn: 'root'
})
export class QuejasService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  listQuejas(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/reportequejas";
    return this.http.get(URL,{headers: headers});
  }

    listQuejasCommon(id_usuario: string) {
      let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
      let URL = URL_SERVICIOS + "/reportequejas/byCommonId/" + id_usuario;
      return this.http.get(URL, { headers: headers });
    }

  showQuejas(queja_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportequejas/"+queja_id;
    return this.http.get(URL,{headers: headers});
  }

  storeQuejas(data:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportequejas";
    return this.http.post(URL,data,{headers: headers});
  }

  editQuejas(data:any,queja_id:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportequejas/"+queja_id;
    return this.http.post(URL,data,{headers: headers});
  }

  deleteQuejas(queja_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportequejas/"+queja_id;
    return this.http.delete(URL,{headers: headers});
  }

}
