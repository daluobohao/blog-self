<template>
  <div class="about-page">
    <div class="profile-card">
      <div class="profile-header">
        <div class="avatar">
          <span class="avatar-text">{{ avatarText }}</span>
        </div>
        <div class="profile-info">
          <h1 class="profile-name">{{ profile.name }}</h1>
          <p class="profile-title">{{ profile.title }}</p>
        </div>
      </div>
      <div class="profile-bio">
        <p>{{ profile.bio }}</p>
      </div>
      <div class="profile-social">
        <a v-for="link in socialLinks" :key="link.name" :href="link.url" target="_blank" rel="noopener noreferrer" class="social-link">
          <span class="social-icon">{{ link.icon }}</span>
          <span>{{ link.name }}</span>
        </a>
      </div>
    </div>

    <div class="stats-section">
      <div class="stat-card">
        <span class="stat-value">{{ stats.articles }}</span>
        <span class="stat-label">文章</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ stats.categories }}</span>
        <span class="stat-label">分类</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ stats.tags }}</span>
        <span class="stat-label">标签</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ stats.comments }}</span>
        <span class="stat-label">评论</span>
      </div>
    </div>

    <div class="about-content">
      <section class="about-section">
        <h2 class="section-title">关于这个博客</h2>
        <div class="section-content">
          <p>这是一个基于 Vue3 + Vite + Node.js 构建的个人博客系统，采用前后端分离架构。</p>
          <p>在这里，我会分享一些技术相关的文章、学习笔记和生活感悟。希望通过博客记录自己的成长，也希望能帮助到其他正在学习的朋友们。</p>
        </div>
      </section>

      <section class="about-section">
        <h2 class="section-title">技术栈</h2>
        <div class="tech-stack">
          <div v-for="tech in techStack" :key="tech.name" class="tech-item">
            <span class="tech-icon">{{ tech.icon }}</span>
            <div class="tech-info">
              <span class="tech-name">{{ tech.name }}</span>
              <span class="tech-desc">{{ tech.description }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="about-section">
        <h2 class="section-title">联系方式</h2>
        <div class="contact-list">
          <div v-for="contact in contacts" :key="contact.label" class="contact-item">
            <span class="contact-icon">{{ contact.icon }}</span>
            <div class="contact-info">
              <span class="contact-label">{{ contact.label }}</span>
              <span class="contact-value">{{ contact.value }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { articleApi, categoryApi, tagApi, commentApi } from '@/api';

export default {
  name: 'About',
  setup() {
    const stats = ref({
      articles: 0,
      categories: 0,
      tags: 0,
      comments: 0
    });

    const profile = ref({
      name: '博主',
      title: '全栈开发者',
      bio: '热爱编程，喜欢探索新技术。专注于 Web 开发领域，希望通过代码创造有价值的东西。'
    });

    const avatarText = computed(() => {
      return profile.value.name.charAt(0).toUpperCase();
    });

    const socialLinks = [
      { name: 'GitHub', icon: '🐙', url: 'https://github.com' },
      { name: 'Twitter', icon: '🐦', url: 'https://twitter.com' },
      { name: 'Email', icon: '📧', url: 'mailto:admin@blog.com' }
    ];

    const techStack = [
      { name: 'Vue 3', icon: '💚', description: '渐进式 JavaScript 框架' },
      { name: 'Vite', icon: '⚡', description: '下一代前端构建工具' },
      { name: 'Node.js', icon: '🟢', description: 'JavaScript 运行时' },
      { name: 'Express', icon: '🚂', description: 'Node.js Web 框架' },
      { name: 'SQLite', icon: '💾', description: '轻量级数据库' }
    ];

    const contacts = [
      { label: '邮箱', icon: '📧', value: 'admin@blog.com' },
      { label: 'GitHub', icon: '🐙', value: 'github.com/username' },
      { label: '微信', icon: '💬', value: 'your_wechat_id' }
    ];

    async function fetchStats() {
      try {
        const [articlesRes, categoriesRes, tagsRes, commentsRes] = await Promise.all([
          articleApi.getList({ page: 1, pageSize: 1 }),
          categoryApi.getList(),
          tagApi.getList(),
          commentApi.getList({ page: 1, pageSize: 1 })
        ]);

        if (articlesRes.success) {
          stats.value.articles = articlesRes.data.total;
        }
        if (categoriesRes.success) {
          stats.value.categories = categoriesRes.data.length;
        }
        if (tagsRes.success) {
          stats.value.tags = tagsRes.data.length;
        }
        if (commentsRes.success) {
          stats.value.comments = commentsRes.data.total;
        }
      } catch (error) {
        console.error('获取统计数据失败:', error);
      }
    }

    onMounted(() => {
      fetchStats();
    });

    return {
      profile,
      avatarText,
      socialLinks,
      stats,
      techStack,
      contacts
    };
  }
};
</script>

<style scoped>
.about-page {
  max-width: 800px;
  margin: 0 auto;
}

.profile-card {
  background: var(--bg-primary);
  border-radius: var(--border-radius-lg);
  padding: 32px;
  margin-bottom: 24px;
  box-shadow: var(--shadow-sm);
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 24px;
}

.avatar {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, var(--primary-color) 0%, #8b5cf6 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar-text {
  font-size: 32px;
  font-weight: 600;
  color: white;
}

.profile-name {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.profile-title {
  font-size: 14px;
  color: var(--text-secondary);
}

.profile-bio {
  margin-bottom: 24px;
}

.profile-bio p {
  font-size: 15px;
  line-height: 1.8;
  color: var(--text-secondary);
  margin: 0;
}

.profile-social {
  display: flex;
  gap: 16px;
}

.social-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: var(--bg-tertiary);
  border-radius: var(--border-radius);
  text-decoration: none;
  color: var(--text-secondary);
  transition: var(--transition);
  font-size: 14px;
}

.social-link:hover {
  background: var(--primary-light);
  color: var(--primary-color);
}

.social-icon {
  font-size: 18px;
}

.stats-section {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: var(--bg-primary);
  border-radius: var(--border-radius);
  padding: 20px;
  text-align: center;
  box-shadow: var(--shadow-sm);
  transition: var(--transition);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.stat-value {
  display: block;
  font-size: 28px;
  font-weight: 600;
  color: var(--primary-color);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary);
}

.about-content {
  background: var(--bg-primary);
  border-radius: var(--border-radius-lg);
  padding: 32px;
  box-shadow: var(--shadow-sm);
}

.about-section {
  margin-bottom: 32px;
}

.about-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color);
}

.section-content p {
  font-size: 15px;
  line-height: 1.8;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.section-content p:last-child {
  margin-bottom: 0;
}

.tech-stack {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

.tech-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: var(--border-radius);
  transition: var(--transition);
}

.tech-item:hover {
  background: var(--bg-tertiary);
}

.tech-icon {
  font-size: 28px;
}

.tech-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.tech-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.tech-desc {
  font-size: 12px;
  color: var(--text-muted);
}

.contact-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: var(--border-radius);
}

.contact-icon {
  font-size: 24px;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.contact-label {
  font-size: 12px;
  color: var(--text-muted);
}

.contact-value {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

@media (max-width: 768px) {
  .profile-card {
    padding: 24px;
  }

  .profile-header {
    flex-direction: column;
    text-align: center;
  }

  .profile-social {
    justify-content: center;
    flex-wrap: wrap;
  }

  .stats-section {
    grid-template-columns: repeat(2, 1fr);
  }

  .about-content {
    padding: 24px;
  }

  .tech-stack,
  .contact-list {
    grid-template-columns: 1fr;
  }
}
</style>
