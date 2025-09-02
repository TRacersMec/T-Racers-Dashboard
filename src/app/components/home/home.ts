import { Component } from '@angular/core';
import { Nav } from '../nav/nav';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [Nav, RouterOutlet],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {}
