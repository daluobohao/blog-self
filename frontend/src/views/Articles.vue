<template>
  <div class="articles-page">
    <div class="page-header">
      <h1 class="page-title">{{ pageTitle }}</h1>
      <p v-if="pageSubtitle" class="page-subtitle">{{ pageSubtitle }}</p>
    </div>

    <div class="filter-bar">
      <div class="filter-section">
        <span class="filter-label">分类:</span>
        <router-link 
          v-for="category in categories" 
          :key="category.id" 
          :to="{ name: 'Category', params: { id: category.id } }"
          class="filter-btn"
          :class="{ active: currentCategoryId === category.id }"
        >
          {{ category.name }}
        </router-link>
      </div>
    </div>

    <div v-if="loading" class="loading">
      <p>加载中...</p>
    </div>
    <div v-else-if="articles.length === 0" class="empty-state">
      <p>暂无文章</p>
    </div>
    <div v-else class="articles-list">
      <ArticleCard 
        v-for="article in articles" 
        :key="article.id" 
        :article="article"
        @tag-click="handleTagClick"
      />
    </div>

    <div v-if="totalPages > 1" class="pagination">
      <button 
        class="pagination-btn" 
        :disabled="currentPage === 1"
        @click="changePage(currentPage - 1)"
      >
        上一页
      </button>
      <button 
        v-for="page in pageNumbers" 
        :key="page"
        class="pagination-btn"
        :class="{ active: page === currentPage }"
        @click="changePage(page)"
      >
        {{ page }}
      </button>
      <button 
        class="pagination-btn" 
        :disabled="currentPage === totalPages"
        @click="changePage(currentPage + 1)"
      >
        下一页
      </button>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { articleApi, categoryApi } from '@/api';
import ArticleCard from '@/components/ArticleCard.vue';

export default {
  name: 'Articles',
  components: {
    ArticleCard
  },
  setup() {
    const route = useRoute();
    const router = useRouter();
    
    const loading = ref(false);
    const articles = ref([]);
    const categories = ref([]);
    const currentPage = ref(1);
    const pageSize = ref(10);
    const total = ref(0);

    const currentCategoryId = computed(() => {
      return route.params.id && route.name === 'Category' ? parseInt(route.params.id) : null;
    });

    const currentTagId = computed(() => {
      return route.params.id && route.name === 'Tag' ? parseInt(route.params.id) : null;
    });

    const pageTitle = computed(() => {
      if (route.name === 'Category') {
        return '文章分类';
      } else if (route.name === 'Tag') {
        return '文章标签';
      }
      return '全部文章';
    });

    const pageSubtitle = computed(() => {
      if (route.name === 'Category') {
        const category = categories.value.find(c => c.id === currentCategoryId.value);
        return category?.description || '';
      }
      return '';
    });

    const totalPages = computed(() => {
      return Math.ceil(total.value / pageSize.value);
    });

    const pageNumbers = computed(() => {
      const pages = [];
      const start = Math.max(1, currentPage.value - 2);
      const end = Math.min(totalPages.value, currentPage.value + 2);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      return pages;
    });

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

    async function fetchArticles() {
      loading.value = true;
      try {
        const params = {
          page: currentPage.value,
          pageSize: pageSize.value,
          status: 'published'
        };

        if (currentCategoryId.value) {
          params.category_id = currentCategoryId.value;
        }

        if (currentTagId.value) {
          params.tag_id = currentTagId.value;
        }

        const response = await articleApi.getList(params);
        if (response.success) {
          articles.value = response.data.list;
          total.value = response.data.total;
        }
      } catch (error) {
        console.error('获取文章失败:', error);
      } finally {
        loading.value = false;
      }
    }

    function changePage(page) {
      if (page < 1 || page > totalPages.value) return;
      currentPage.value = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function handleTagClick(tag) {
      router.push({ name: 'Tag', params: { id: tag.id } });
    }

    watch([currentCategoryId, currentTagId], () => {
      currentPage.value = 1;
      fetchArticles();
    });

    watch(currentPage, () => {
      fetchArticles();
    });

    onMounted(() => {
      fetchCategories();
      fetchArticles();
    });

    return {
      loading,
      articles,
      categories,
      currentCategoryId,
      currentPage,
      totalPages,
      pageNumbers,
      pageTitle,
      pageSubtitle,
      changePage,
      handleTagClick
    };
  }
};
</script>

<style scoped>
.articles-page {
  padding-bottom: 40px;
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
}

.filter-bar {
  background: var(--bg-primary);
  border-radius: var(--border-radius);
  padding: 16px 20px;
  margin-bottom: 24px;
  box-shadow: var(--shadow-sm);
}

.filter-section {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-label {
  font-size: 14px;
  color: var(--text-secondary);
  margin-right: 8px;
}

.filter-btn {
  display: inline-flex;
  align-items: center;
  padding: 6px 16px;
  font-size: 14px;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  border-radius: var(--border-radius-sm);
  text-decoration: none;
  transition: var(--transition);
}

.filter-btn:hover {
  color: var(--primary-color);
  background: var(--primary-light);
}

.filter-btn.active {
  color: white;
  background: var(--primary-color);
}

.loading,
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-muted);
}

.articles-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

@media (max-width: 768px) {
  .articles-list {
    grid-template-columns: 1fr;
  }

  .filter-section {
    gap: 6px;
  }

  .filter-btn {
    padding: 5px 12px;
    font-size: 13px;
  }
}
</style>
