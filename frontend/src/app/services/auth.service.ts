import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Usuario } from '../models';
const SESSION_KEY='fh_session_v2'; const API='/api/usuarios';
function readSession():Usuario|null{try{const v=localStorage.getItem(SESSION_KEY);return v?JSON.parse(v) as Usuario:null;}catch{localStorage.removeItem(SESSION_KEY);return null;}}
@Injectable({providedIn:'root'})
export class AuthService{
 private readonly http=inject(HttpClient);private readonly _actual=signal<Usuario|null>(readSession());
 readonly actual=this._actual.asReadonly();readonly admin=computed(()=>this._actual()?.rol==='ADMIN');
 private guardarSesion(u:Usuario){const safe:Usuario={id:u.id,nombre:u.nombre,email:u.email,rol:u.rol,bio:u.bio??'',fecha:u.fecha??new Date().toISOString()};this._actual.set(safe);localStorage.setItem(SESSION_KEY,JSON.stringify(safe));}
 login(email:string,password:string,ok:()=>void,error:(m:string)=>void):void{this.http.post<Usuario>(`${API}/login`,{email:email.trim().toLowerCase(),password}).subscribe({next:u=>{this.guardarSesion(u);ok();},error:r=>error(r.status===401?'Correo o contraseña incorrectos.':'No fue posible conectar con el servicio de usuarios. Inténtalo nuevamente.')});}
 registro(nombre:string,email:string,password:string,ok:()=>void,error:(m:string)=>void):void{this.http.post<Usuario>(API,{nombre:nombre.trim(),email:email.trim().toLowerCase(),password}).subscribe({next:u=>{this.guardarSesion(u);ok();},error:r=>error(r.status===409?'Ese correo ya está registrado.':r.status===0?'No fue posible conectar con el servicio de usuarios.':'No se pudo crear la cuenta. Revisa los datos e inténtalo nuevamente.')});}
 recuperar(email:string,done:(m:string)=>void):void{this.http.post<{mensaje:string}>(`${API}/recuperar`,{email:email.trim().toLowerCase()}).subscribe({next:()=>done('Solicitud recibida. La recuperación por correo está simulada para esta entrega.'),error:()=>done('No fue posible contactar al servicio de usuarios.')});}
 actualizar(nombre:string,bio:string,done:(ok:boolean)=>void):void{const u=this._actual();if(!u){done(false);return;}this.http.put<Usuario>(`${API}/${u.id}`,{nombre:nombre.trim(),bio:bio.trim()}).subscribe({next:x=>{this.guardarSesion({...u,...x,nombre:nombre.trim(),bio:bio.trim()});done(true);},error:()=>done(false)});}
 cerrar():void{this._actual.set(null);localStorage.removeItem(SESSION_KEY);}
}
export const CLAVE_SEGURA=/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,24}$/;