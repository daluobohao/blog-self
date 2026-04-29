<template>
  <router-link :to="`/article/${article.id}`" class="article-card">
    <div v-if="article.cover_image" class="article-cover">
      <img :src="article.cover_image" :alt="article.title" />
    </div>
    <div class="article-content">
      <h3 class="article-title">{{ article.title }}</h3>
      <p v-if="article.excerpt" class="article-excerpt">{{ article.excerpt }}</p>
      <div class="article-meta">
        <span class="meta-item">
          <span class="meta-label">分类:</span>
          <span class="meta-value">{{ article.category_name || '未分类' }}</span>
        </span>
        <span class="meta-item">
          <span class="meta-label">作者:</span>
          <span class="meta-value">{{ article.author_name }}</span>
        </span>
        <span class="meta-item">
          <span class="meta-label">阅读:</span>
          <span class="meta-value">{{ article.views }}</span>
        </span>
        <span class="meta-item">
          <span class="meta-label">发布:</span>
          <span class="meta-value">{{ formatDate(article.created_at) }}</span>
        </span>
      </div>
      <div v-if="article.tags && article.tags.length > 0" class="article-tags">
        <span 
          v-for="tag in article.tags" 
          :key="tag.id" 
          class="tag"
          @click.stop="$emit('tagClick', tag)"
        >
          {{ tag.name }}
        </span>
      </div>
    </div>
  </router-link>
</template>

<script>
export default {
  name: 'ArticleCard',
  props: {
    article: {
      type: Object,
      required: true
    }
  },
  emits: ['tagClick'],
  setup(props) {
    function formatDate(dateStr) {
      if (!dateStr) return '';
      const date = new Date(dateStr);
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
    }

    return {
      formatDate
    };
  }
};
</script>

<style scoped>
.article-card {
  display: block;
  background: var(--bg-primary);
  border-radius: var(--border-radius);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: var(--transition);
  text-decoration: none;
}

.article-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.article-cover {
  width: 100%;
  height: 200px;
  overflow: hidden;
}

.article-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: var(--transition-slow);
}

.article-card:hover .article-cover img {
  transform: scale(1.05);
}

.article-content {
  padding: 20px;
}

.article-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
  line-height: 1.4;
  transition: var(--transition);
}

.article-card:hover .article-title {
  color: var(--primary-color);
}

.article-excerpt {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-bottom: 12px;
}

.meta-item {
  font-size: 12px;
  color: var(--text-muted);
}

.meta-label {
  margin-right: 4px;
}

.meta-value {
  color: var(--text-secondary);
}

.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
