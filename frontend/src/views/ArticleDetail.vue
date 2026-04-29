<template>
  <div class="article-detail-page">
    <div v-if="loading" class="loading">
      <p>加载中...</p>
    </div>
    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <router-link to="/articles" class="btn btn-primary">返回文章列表</router-link>
    </div>
    <template v-else>
      <article class="article-content">
        <header class="article-header">
          <h1 class="article-title">{{ article.title }}</h1>
          <div class="article-meta">
            <span class="meta-item">
              <span class="meta-icon">👤</span>
              <span>{{ article.author_name || '匿名' }}</span>
            </span>
            <span class="meta-item">
              <span class="meta-icon">📁</span>
              <router-link v-if="article.category_id" :to="`/category/${article.category_id}`">
                {{ article.category_name }}
              </router-link>
              <span v-else>未分类</span>
            </span>
            <span class="meta-item">
              <span class="meta-icon">👁️</span>
              <span>{{ article.views }} 阅读</span>
            </span>
            <span class="meta-item">
              <span class="meta-icon">📅</span>
              <span>{{ formatDate(article.created_at) }}</span>
            </span>
          </div>
          <div v-if="article.tags && article.tags.length > 0" class="article-tags">
            <router-link 
              v-for="tag in article.tags" 
              :key="tag.id" 
              :to="`/tag/${tag.id}`"
              class="tag"
            >
              #{{ tag.name }}
            </router-link>
          </div>
        </header>

        <div v-if="article.cover_image" class="article-cover">
          <img :src="article.cover_image" :alt="article.title" />
        </div>

        <div class="article-body" v-html="article.content"></div>
      </article>

      <div class="article-nav">
        <router-link 
          v-if="prevArticle" 
          :to="`/article/${prevArticle.id}`"
          class="nav-item nav-prev"
        >
          <span class="nav-label">← 上一篇</span>
          <span class="nav-title">{{ prevArticle.title }}</span>
        </router-link>
        <router-link 
          v-if="nextArticle" 
          :to="`/article/${nextArticle.id}`"
          class="nav-item nav-next"
        >
          <span class="nav-label">下一篇 →</span>
          <span class="nav-title">{{ nextArticle.title }}</span>
        </router-link>
      </div>

      <section class="comments-section">
        <h2 class="section-title">评论 ({{ comments.length }})</h2>
        
        <form @submit.prevent="submitComment" class="comment-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">昵称 *</label>
              <input 
                v-model="commentForm.nickname" 
                type="text" 
                class="form-input" 
                placeholder="请输入昵称"
                required
              />
            </div>
            <div class="form-group">
              <label class="form-label">邮箱</label>
              <input 
                v-model="commentForm.email" 
                type="email" 
                class="form-input" 
                placeholder="请输入邮箱（不公开）"
              />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">评论内容 *</label>
            <textarea 
              v-model="commentForm.content" 
              class="form-input form-textarea" 
              placeholder="写下你的评论..."
              required
            ></textarea>
          </div>
          <button type="submit" class="btn btn-primary" :disabled="submitting">
            {{ submitting ? '提交中...' : '发表评论' }}
          </button>
        </form>

        <div v-if="commentsLoading" class="loading">
          <p>加载评论中...</p>
        </div>
        <div v-else-if="comments.length === 0" class="empty-state">
          <p>暂无评论，来发表第一条评论吧！</p>
        </div>
        <div v-else class="comments-list">
          <div v-for="comment in comments" :key="comment.id" class="comment-item">
            <div class="comment-avatar">
              <span class="avatar-text">{{ getAvatarText(comment.nickname) }}</span>
            </div>
            <div class="comment-body">
              <div class="comment-header">
                <span class="comment-author">{{ comment.nickname }}</span>
                <span class="comment-time">{{ formatDate(comment.created_at) }}</span>
              </div>
              <p class="comment-text">{{ comment.content }}</p>
            </div>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { articleApi, commentApi } from '@/api';

export default {
  name: 'ArticleDetail',
  setup() {
    const route = useRoute();
    const router = useRouter();

    const loading = ref(false);
    const error = ref('');
    const article = ref({});
    const comments = ref([]);
    const commentsLoading = ref(false);
    const prevArticle = ref(null);
    const nextArticle = ref(null);

    const commentForm = ref({
      nickname: '',
      email: '',
      content: ''
    });
    const submitting = ref(false);

    function formatDate(dateStr) {
      if (!dateStr) return '';
      const date = new Date(dateStr);
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }

    function getAvatarText(nickname) {
      if (!nickname) return '?';
      return nickname.charAt(0).toUpperCase();
    }

    async function fetchArticle() {
      loading.value = true;
      error.value = '';
      try {
        const response = await articleApi.getById(route.params.id);
        if (response.success) {
          article.value = response.data;
          await fetchComments();
        }
      } catch (err) {
        error.value = err.message || '文章加载失败';
      } finally {
        loading.value = false;
      }
    }

    async function fetchComments() {
      commentsLoading.value = true;
      try {
        const response = await commentApi.getList({
          article_id: route.params.id,
          pageSize: 100,
          status: 'approved'
        });
        if (response.success) {
          comments.value = response.data.list;
        }
      } catch (err) {
        console.error('获取评论失败:', err);
      } finally {
        commentsLoading.value = false;
      }
    }

    async function submitComment() {
      submitting.value = true;
      try {
        const response = await commentApi.create({
          article_id: parseInt(route.params.id),
          nickname: commentForm.value.nickname,
          email: commentForm.value.email || null,
          content: commentForm.value.content
        });
        if (response.success) {
          commentForm.value = { nickname: '', email: '', content: '' };
          alert('评论提交成功，等待审核！');
        }
      } catch (err) {
        alert(err.message || '提交失败');
      } finally {
        submitting.value = false;
      }
    }

    watch(() => route.params.id, () => {
      fetchArticle();
    });

    onMounted(() => {
      fetchArticle();
    });

    return {
      loading,
      error,
      article,
      comments,
      commentsLoading,
      prevArticle,
      nextArticle,
      commentForm,
      submitting,
      formatDate,
      getAvatarText,
      submitComment
    };
  }
};
</script>

<style scoped>
.article-detail-page {
  max-width: 800px;
  margin: 0 auto;
}

.loading,
.error-state,
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-muted);
}

.error-state {
  color: var(--danger-color);
}

.error-state .btn {
  margin-top: 16px;
}

.article-content {
  background: var(--bg-primary);
  border-radius: var(--border-radius-lg);
  padding: 32px;
  box-shadow: var(--shadow-sm);
}

.article-header {
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border-color);
}

.article-title {
  font-size: 28px;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.4;
  margin-bottom: 16px;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: var(--text-secondary);
}

.meta-icon {
  font-size: 16px;
}

.meta-item a {
  color: var(--text-secondary);
  text-decoration: none;
}

.meta-item a:hover {
  color: var(--primary-color);
}

.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.article-tags .tag {
  padding: 4px 12px;
  font-size: 13px;
  background: var(--bg-tertiary);
  color: var(--text-secondary);
  border-radius: 9999px;
  text-decoration: none;
  transition: var(--transition);
}

.article-tags .tag:hover {
  background: var(--primary-light);
  color: var(--primary-color);
}

.article-cover {
  margin-bottom: 24px;
  border-radius: var(--border-radius);
  overflow: hidden;
}

.article-cover img {
  width: 100%;
  height: auto;
}

.article-body {
  font-size: 16px;
  line-height: 1.8;
  color: var(--text-primary);
}

.article-body :deep(h1),
.article-body :deep(h2),
.article-body :deep(h3),
.article-body :deep(h4),
.article-body :deep(h5),
.article-body :deep(h6) {
  margin-top: 24px;
  margin-bottom: 12px;
  font-weight: 600;
  line-height: 1.4;
}

.article-body :deep(p) {
  margin-bottom: 16px;
}

.article-body :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: var(--border-radius);
}

.article-body :deep(blockquote) {
  margin: 16px 0;
  padding: 12px 20px;
  border-left: 4px solid var(--primary-color);
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.article-body :deep(code) {
  padding: 2px 6px;
  background: var(--bg-tertiary);
  border-radius: 4px;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 14px;
}

.article-body :deep(pre) {
  margin: 16px 0;
  padding: 16px;
  background: #1e1e1e;
  border-radius: var(--border-radius);
  overflow-x: auto;
}

.article-body :deep(pre code) {
  background: none;
  padding: 0;
  color: #d4d4d4;
}

.article-body :deep(ul),
.article-body :deep(ol) {
  margin: 16px 0;
  padding-left: 24px;
}

.article-body :deep(li) {
  margin-bottom: 8px;
}

.article-nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin: 32px 0;
}

.nav-item {
  background: var(--bg-primary);
  border-radius: var(--border-radius);
  padding: 20px;
  text-decoration: none;
  transition: var(--transition);
  box-shadow: var(--shadow-sm);
}

.nav-item:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.nav-label {
  display: block;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.nav-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.comments-section {
  background: var(--bg-primary);
  border-radius: var(--border-radius-lg);
  padding: 32px;
  box-shadow: var(--shadow-sm);
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 24px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color);
}

.comment-form {
  margin-bottom: 32px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.comment-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: var(--border-radius);
}

.comment-avatar {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  background: var(--primary-color);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-text {
  font-size: 16px;
  font-weight: 600;
  color: white;
}

.comment-body {
  flex: 1;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.comment-author {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.comment-time {
  font-size: 12px;
  color: var(--text-muted);
}

.comment-text {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0;
}

@media (max-width: 768px) {
  .article-content {
    padding: 20px;
  }

  .article-title {
    font-size: 24px;
  }

  .article-meta {
    gap: 12px;
  }

  .article-nav {
    grid-template-columns: 1fr;
  }

  .comments-section {
    padding: 20px;
  }

  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
