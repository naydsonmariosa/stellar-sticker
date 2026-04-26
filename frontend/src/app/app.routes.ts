import { Routes } from '@angular/router';
import { AlbumPageComponent } from './features/album/album-page.component';
import { HomePageComponent } from './features/home/home-page.component';
import { MainLayoutComponent } from './features/layout/main-layout.component';
import { OpenPackPageComponent } from './features/packs/open-pack-page.component';
import { StickerInventoryPageComponent } from './features/stickers/sticker-inventory-page.component';
import { CreateUserPageComponent } from './features/users/create-user-page.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: '', component: HomePageComponent },
      { path: 'create-user', component: CreateUserPageComponent },
      { path: 'album', component: AlbumPageComponent },
      { path: 'packs/open', component: OpenPackPageComponent },
      { path: 'stickers', component: StickerInventoryPageComponent },
    ],
  },
  { path: '**', redirectTo: '' },
];
