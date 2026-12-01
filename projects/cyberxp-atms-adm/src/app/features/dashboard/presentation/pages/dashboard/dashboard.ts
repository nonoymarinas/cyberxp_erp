import { Component, inject } from '@angular/core';
import { CxpButton } from 'cyberxp-ui';
import { MockStore } from '../../../../../core/infrastructure/mock/mock-store';
@Component({selector:'app-dashboard',imports:[CxpButton],templateUrl:'./dashboard.html',styleUrl:'./dashboard.css'})
export class Dashboard {readonly store=inject(MockStore);readonly metrics=[{label:'Subscribers',key:'subscribers'},{label:'Subscriptions',key:'subscriptions'},{label:'Pending Activations',key:'pending-activations'},{label:'Applications',key:'application-registry'}];}
