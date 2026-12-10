
import Login from "@/views/login.vue";
import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router";

const UserRoleEnum = {
  USER: 0,
  ADMIN: 1,
} as const;

const roleDefaultRoute: Record<number, string> = {
  [UserRoleEnum.ADMIN]: "/admin/dashboard",
  [UserRoleEnum.USER]: "/public/dashboard",
};

const routes: Array<RouteRecordRaw> = [
  { path: "/", redirect: "/login" },
  { path: "/login", name: "login", component: Login },

  {
    path: "/admin/dashboard",
    component: () => import("@/views/admin/dashboard.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.ADMIN] },
  },
  {
    path: "/admin/users",
    component: () => import("@/views/admin/users.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.ADMIN] },
  },
  {
    path: "/admin/users/:id",
    component: () => import("@/views/admin/user-profile.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.ADMIN] },
    props: true,
  },
  {
    path: "/admin/work-units",
    component: () => import("@/views/admin/work-units.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.ADMIN] },
  },
  {
    path: "/admin/approvals",
    component: () => import("@/views/admin/approvals.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.ADMIN] },
  },
  {
    path: "/admin/performance-history",
    component: () => import("@/views/admin/performance-history.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.ADMIN] },
  },
  {
    path: "/admin/periodic-performance-history",
    component: () => import("@/views/admin/periodic-performance-history.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.ADMIN] },
  },
  {
    path: "/admin/pppk-archives",
    component: () => import("@/views/admin/pppk-archives.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.ADMIN] },
  },
  {
    path: "/public/dashboard",
    component: () => import("@/views/public/dashboard.vue"),
    meta: {
      requiresAuth: true,
      roles: [UserRoleEnum.USER],
    },
  },
  {
    path: "/public/employee",
    component: () => import("@/views/public/employee.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/public/family",
    component: () => import("@/views/public/family.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/public/education",
    component: () => import("@/views/public/education.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/public/certificate",
    component: () => import("@/views/public/certificate.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/public/profession",
    component: () => import("@/views/public/profession.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/public/achievement",
    component: () => import("@/views/public/achievement.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/public/organization",
    component: () => import("@/views/public/organization.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/public/position",
    component: () => import("@/views/public/position.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/public/assignment",
    component: () => import("@/views/public/assignment.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/public/submissions",
    component: () => import("@/views/public/submissions.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/settings",
    component: () => import("@/views/account/settings.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER, UserRoleEnum.ADMIN] },
  },
  {
    path: "/public/annual-performance",
    component: () => import("@/views/public/annual-performance.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/public/periodic-performance",
    component: () => import("@/views/public/periodic-performance.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/public/pppk",
    component: () => import("@/views/public/pppk.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
  {
    path: "/public/:module",
    component: () => import("@/views/public/history-module.vue"),
    meta: { requiresAuth: true, roles: [UserRoleEnum.USER] },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, _, next) => {
  const user = localStorage.getItem("user");
  const token = localStorage.getItem("access_token");
  const userRole = Number(localStorage.getItem("user_role"));
  const requiredRoles = to.meta.roles as number[] | undefined;

  if (to.meta.requiresAuth && (!user || !token)) {
    localStorage.removeItem("user");
    localStorage.removeItem("user_role");
    next("/login");
  } else if (requiredRoles && !requiredRoles.includes(userRole)) {
    next(roleDefaultRoute[userRole] ?? "/login");
  } else {
    next();
  }
});

export default router;
