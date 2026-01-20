import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class DirectivosService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }
  listDirectivos(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/directivos";
    return this.http.get(URL,{headers: headers});
  }

  listConfig(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/directivos/config";
    return this.http.get(URL,{headers: headers});
  }

  showDirectivo(usuario_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/directivos/"+usuario_id;
    return this.http.get(URL,{headers: headers});
  }

  storeDirectivo(data:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/directivos";
    return this.http.post(URL,data,{headers: headers});
  }

  editDirectivo(data:any,id_usuario:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/directivos/"+id_usuario;
    return this.http.post(URL,data,{headers: headers});
  }

  deleteDirectivo(id_usuario:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/directivos/"+id_usuario;
    return this.http.delete(URL,{headers: headers});
  }
}
