import { Routes } from '@angular/router';
import { SignIn } from './components/sign-in/sign-in';
import { Home } from './components/home/home';
import { Organization } from './components/organization/organization';
import { Accomplishments } from './components/accomplishments/accomplishments';
import { Team } from './components/team/team';
import { Sponsor } from './components/sponsor/sponsor';
import { AuthGuard } from './guards/auth-guard';

export const routes: Routes = [
  {
    path: 'sign-in',
    component: SignIn,
  },
  {
    path: '',
    component: Home,
    children: [
      {
        path: '',
        component: Organization,
        canActivate: [AuthGuard],
      },
      {
        path: 'accomplishments',
        component: Accomplishments,
        canActivate: [AuthGuard],
      },
      {
        path: 'team',
        component: Team,
        canActivate: [AuthGuard],
      },
      {
        path: 'sponsor',
        component: Sponsor,
        canActivate: [AuthGuard],
      },
    ],
  },
];
