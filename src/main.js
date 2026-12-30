import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import Beranda from './views/Beranda.vue'
import Album from './views/Album.vue'
import Momen from './views/Momen.vue'
import Chat from './views/Chat.vue'
import './style.css'
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Beranda }, { path: '/album', component: Album },
    { path: '/momen', component: Momen }, { path: '/chat', component: Chat }
  ]
})
createApp(App).use(router).mount('#app')
