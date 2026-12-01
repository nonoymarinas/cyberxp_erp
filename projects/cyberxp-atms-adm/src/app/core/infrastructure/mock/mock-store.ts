import { Injectable, signal } from '@angular/core';
export interface RecordItem { id: string; name: string; status: string; detail: string; fields?: Record<string,string>; }
@Injectable({providedIn:'root'})
export class MockStore {
 readonly records = signal<Record<string,RecordItem[]>>({
 'subscribers': [{id:'SUB-000001',name:'Demo Construction Corp.',status:'Active',detail:'Enterprise'}, {id:'SUB-000002',name:'Demo Logistics Inc.',status:'Pending',detail:'Standard'}],
 'subscriptions': [{id:'SUBS-001',name:'Demo Construction Corp.',status:'Active',detail:'Enterprise'}],
 'plans': [{id:'PLAN-001',name:'Standard',status:'Active',detail:'Core applications'},{id:'PLAN-002',name:'Enterprise',status:'Active',detail:'Extended applications'}],
 'user-accounts': [{id:'USR-001',name:'Demo Platform Administrator',status:'Active',detail:'Platform'}],
 'platform-administrators': [{id:'USR-001',name:'Demo Platform Administrator',status:'Active',detail:'Platform'}],
 'roles': [{id:'ROLE-001',name:'Platform Super Admin',status:'Active',detail:'Platform scope'}],
 'application-registry': [{id:'APP-001',name:'CXP-HRMS',status:'Active',detail:'Human Resources'}],
 'audit-logs': [{id:'AUD-001',name:'Demo workspace initialized',status:'Recorded',detail:'Mock event'}]
 });
 list(key:string):RecordItem[]{return this.records()[key] ?? [];}
 add(key:string,item:RecordItem):void {this.records.update(r=>({...r,[key]:[...this.list(key),item]}));}
 register(fields:Record<string,string>):void {
 const id='SUB-'+crypto.randomUUID().slice(0,8);
 this.add('subscribers',{id,name:fields['Subscriber Name'],status:'Pending',detail:fields['Subscription Plan'],fields:{...fields}});
 this.add('subscriptions',{id:'SUBS-'+id,name:fields['Subscriber Name'],status:'Pending',detail:fields['Subscription Plan']});
 const user={id:'USR-'+id,name:fields['Username'],status:'Pending',detail:fields['Administrator Email']};
 for(const key of ['user-accounts','subscriber-administrators','pending-activations']) this.add(key,user);
 this.add('audit-logs',{id:'AUD-'+id,name:'Mock subscriber registered',status:'Recorded',detail:id});
 }
}
