import { createRouter, createWebHistory } from 'vue-router';

// 路由懒加载
const LoginPage = () => import('../views/LoginPage.vue');
const TodoListPage = () => import('../views/TodoListPage.vue');
const PersonalInfoPage = () => import('../views/PersonalInfoPage.vue');

// 路由配置
const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'login',
    component: LoginPage,
    meta: { requiresAuth: false }
  },
  {
    path: '/todo/list',
    name: 'todoList',
    component: TodoListPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/personal/info',
    name: 'personalInfo',
    component: PersonalInfoPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login'
  }
];

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes
});

// 路由守卫
router.beforeEach((to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
  const isAuthenticated = localStorage.getItem('token');
  
  if (requiresAuth && !isAuthenticated) {
    // 需要认证但未登录，跳转登录页
    next('/login');
  } else if (!requiresAuth && isAuthenticated && to.path === '/login') {
    // 已登录且访问登录页，跳转首页
    next('/todo/list');
  } else {
    next();
  }
});

export default router;
