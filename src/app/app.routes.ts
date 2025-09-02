import { Routes } from '@angular/router';
import { SignIn } from './components/sign-in/sign-in';
import { Home } from './components/home/home';
import { Organization } from './components/organization/organization';
import { Accomplishments } from './components/accomplishments/accomplishments';
import { Team } from './components/team/team';
import { Sponsor } from './components/sponsor/sponsor';

export const routes: Routes = [
  {
    path: 's',
    component: SignIn,
  },
  {
    path: '',
    component: Home,
    children: [
      {
        path: '',
        component: Organization,
      },
      {
        path: 'accomplishments',
        component: Accomplishments,
      },
      {
        path: 'team',
        component: Team,
      },
      {
        path: 'sponsor',
        component: Sponsor,
      },
    ],
  },
];
