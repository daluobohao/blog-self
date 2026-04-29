<template>
  <header class="header">
    <div class="header-inner">
      <router-link to="/" class="logo">
        <span class="logo-text">My Blog</span>
      </router-link>
      <nav class="nav">
        <router-link 
          v-for="item in navItems" 
          :key="item.path"
          :to="item.path" 
          class="nav-link"
          :class="{ active: isActive(item.path) }"
        >
          {{ item.name }}
        </router-link>
      </nav>
      <div class="header-actions">
        <template v-if="isLoggedIn">
          <span class="user-name">{{ user.nickname || user.username }}</span>
          <button class="btn btn-sm btn-secondary" @click="logout">退出</button>
        </template>
        <template v-else>
          <router-link to="/login" class="btn btn-sm btn-outline">登录</router-link>
        </template>
      </div>
    </div>
  </header>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { userApi } from '@/api';

export default {
  name: 'Header',
  setup() {
    const route = useRoute();
    const router = useRouter();
    
    const isLoggedIn = ref(false);
    const user = ref({});

    const navItems = [
      { path: '/', name: '首页' },
      { path: '/articles', name: '文章' },
      { path: '/about', name: '关于' }
    ];

    function isActive(path) {
      if (path === '/') {
        return route.path === '/';
      }
      return route.path.startsWith(path);
    }

    async function fetchUserInfo() {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await userApi.getCurrentUser();
          if (response.success) {
            isLoggedIn.value = true;
            user.value = response.data;
          }
        } catch (error) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
    }

    function logout() {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      isLoggedIn.value = false;
      user.value = {};
      router.push('/');
    }

    onMounted(() => {
      fetchUserInfo();
    });

    return {
      navItems,
      isActive,
      isLoggedIn,
      user,
      logout
    };
  }
};
</script>

<style scoped>
.header {
  background: white;
  box-shadow: var(--shadow-sm);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-inner {
  max-width: var(--container-max-width);
  margin: 0 auto;
  padding: 0 20px;
  height: var(--header-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  text-decoration: none;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
}

.logo:hover .logo-text {
  color: var(--primary-color);
}

.nav {
  display: flex;
  gap: 8px;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  padding: 8px 16px;
  font-size: 14px;
  color: var(--text-secondary);
  text-decoration: none;
  border-radius: var(--border-radius-sm);
  transition: var(--transition);
}

.nav-link:hover {
  color: var(--primary-color);
  background: var(--bg-tertiary);
}

.nav-link.active {
  color: var(--primary-color);
  background: var(--primary-light);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-name {
  font-size: 14px;
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .header-inner {
    padding: 0 16px;
  }

  .nav {
    display: none;
  }
}
</style>
