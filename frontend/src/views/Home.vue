<template>
  <div class="home-page">
    <section class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">欢迎来到我的博客</h1>
        <p class="hero-subtitle">记录技术与生活的点滴</p>
        <router-link to="/articles" class="btn btn-primary btn-lg">浏览文章</router-link>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2 class="section-title">最新文章</h2>
        <router-link to="/articles" class="view-more">查看全部 →</router-link>
      </div>
      <div v-if="loading" class="loading">
        <p>加载中...</p>
      </div>
      <div v-else-if="articles.length === 0" class="empty-state">
        <p>暂无文章</p>
      </div>
      <div v-else class="articles-grid">
        <ArticleCard 
          v-for="article in articles" 
          :key="article.id" 
          :article="article"
          @tag-click="handleTagClick"
        />
      </div>
    </section>

    <section class="section">
      <div class="sidebar-layout">
        <div class="sidebar-card">
          <h3 class="card-title">文章分类</h3>
          <div v-if="categories.length === 0" class="empty-state">
            <p>暂无分类</p>
          </div>
          <div v-else class="category-list">
            <router-link 
              v-for="category in categories" 
              :key="category.id" 
              :to="`/category/${category.id}`"
              class="category-item"
            >
              <span class="category-name">{{ category.name }}</span>
              <span class="category-count">({{ category.article_count }})</span>
            </router-link>
          </div>
        </div>

        <div class="sidebar-card">
          <h3 class="card-title">热门标签</h3>
          <div v-if="tags.length === 0" class="empty-state">
            <p>暂无标签</p>
          </div>
          <div v-else class="tags-cloud">
            <router-link 
              v-for="tag in tags" 
              :key="tag.id" 
              :to="`/tag/${tag.id}`"
              class="tag"
              :style="{ fontSize: getTagFontSize(tag.article_count) }"
            >
              {{ tag.name }}
            </router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { articleApi, categoryApi, tagApi } from '@/api';
import ArticleCard from '@/components/ArticleCard.vue';

export default {
  name: 'Home',
  components: {
    ArticleCard
  },
  setup() {
    const router = useRouter();
    const loading = ref(false);
    const articles = ref([]);
    const categories = ref([]);
    const tags = ref([]);

    async function fetchLatestArticles() {
      loading.value = true;
      try {
        const response = await articleApi.getList({ page: 1, pageSize: 6, status: 'published' });
        if (response.success) {
          articles.value = response.data.list;
        }
      } catch (error) {
        console.error('获取文章失败:', error);
      } finally {
        loading.value = false;
      }
    }

    async function fetchCategories() {
      try {
        const response = await categoryApi.getList();
        if (response.success) {
          categories.value = response.data;
        }
      } catch (error) {
        console.error('获取分类失败:', error);
      }
    }

    async function fetchTags() {
      try {
        const response = await tagApi.getList();
        if (response.success) {
          tags.value = response.data.filter(t => t.article_count > 0);
        }
      } catch (error) {
        console.error('获取标签失败:', error);
      }
    }

    function handleTagClick(tag) {
      router.push(`/tag/${tag.id}`);
    }

    function getTagFontSize(count) {
      const min = 12;
      const max = 20;
      const maxCount = Math.max(...tags.value.map(t => t.article_count), 1);
      const size = min + (max - min) * (count / maxCount);
      return `${size}px`;
    }

    onMounted(() => {
      fetchLatestArticles();
      fetchCategories();
      fetchTags();
    });

    return {
      loading,
      articles,
      categories,
      tags,
      handleTagClick,
      getTagFontSize
    };
  }
};
</script>

<style scoped>
.home-page {
  padding-bottom: 40px;
}

.hero-section {
  background: linear-gradient(135deg, var(--primary-color) 0%, #8b5cf6 100%);
  border-radius: var(--border-radius-lg);
  padding: 60px 40px;
  text-align: center;
  margin-bottom: 40px;
}

.hero-title {
  font-size: 36px;
  font-weight: 700;
  color: white;
  margin-bottom: 16px;
}

.hero-subtitle {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 32px;
}

.section {
  margin-bottom: 40px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.view-more {
  font-size: 14px;
  color: var(--text-secondary);
  text-decoration: none;
  transition: var(--transition);
}

.view-more:hover {
  color: var(--primary-color);
}

.loading,
.empty-state {
  text-align: center;
  padding: 40px;
  color: var(--text-muted);
}

.articles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

.sidebar-layout {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.sidebar-card {
  background: var(--bg-primary);
  border-radius: var(--border-radius);
  padding: 24px;
  box-shadow: var(--shadow-sm);
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color);
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.category-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: var(--border-radius-sm);
  text-decoration: none;
  transition: var(--transition);
}

.category-item:hover {
  background: var(--bg-tertiary);
}

.category-name {
  font-size: 14px;
  color: var(--text-primary);
}

.category-count {
  font-size: 12px;
  color: var(--text-muted);
}

.tags-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tags-cloud .tag {
  display: inline-block;
  padding: 6px 14px;
  font-size: 14px;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  border-radius: 9999px;
  text-decoration: none;
  transition: var(--transition);
}

.tags-cloud .tag:hover {
  background: var(--primary-light);
  color: var(--primary-color);
}

@media (max-width: 768px) {
  .hero-section {
    padding: 40px 20px;
  }

  .hero-title {
    font-size: 28px;
  }

  .hero-subtitle {
    font-size: 16px;
  }

  .articles-grid {
    grid-template-columns: 1fr;
  }
}
</style>
