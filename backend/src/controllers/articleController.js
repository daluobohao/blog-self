import { getQuery, runQuery, allQuery } from '../config/database.js';

async function getArticles(req, res, next) {
  try {
    const { page = 1, pageSize = 10, category_id, tag_id, status = 'published' } = req.query;
    const offset = (page - 1) * pageSize;
    
    let whereConditions = [];
    let params = [];

    if (status && !req.user) {
      whereConditions.push('a.status = ?');
      params.push(status);
    }

    if (category_id) {
      whereConditions.push('a.category_id = ?');
      params.push(category_id);
    }

    const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

    let countSql = `SELECT COUNT(*) as total FROM articles a ${whereClause}`;
    let listSql = `
      SELECT a.*, c.name as category_name, u.nickname as author_name, u.avatar as author_avatar
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN users u ON a.author_id = u.id
      ${whereClause}
      ORDER BY a.created_at DESC
      LIMIT ? OFFSET ?
    `;
    
    const listParams = [...params, parseInt(pageSize), offset];
    
    if (tag_id) {
      countSql = `
        SELECT COUNT(DISTINCT a.id) as total FROM articles a
        JOIN article_tags at ON a.id = at.article_id
        ${whereClause}
      `;
      listSql = `
        SELECT a.*, c.name as category_name, u.nickname as author_name, u.avatar as author_avatar
        FROM articles a
        JOIN article_tags at ON a.id = at.article_id
        LEFT JOIN categories c ON a.category_id = c.id
        LEFT JOIN users u ON a.author_id = u.id
        ${whereClause} AND at.tag_id = ?
        ORDER BY a.created_at DESC
        LIMIT ? OFFSET ?
      `;
      listParams.splice(listParams.length - 2, 0, parseInt(tag_id));
    }

    const countResult = await getQuery(countSql, params);
    const articles = await allQuery(listSql, listParams);

    for (let article of articles) {
      const tags = await allQuery(`
        SELECT t.* FROM tags t
        JOIN article_tags at ON t.id = at.tag_id
        WHERE at.article_id = ?
      `, [article.id]);
      article.tags = tags;
    }

    res.json({
      success: true,
      data: {
        list: articles,
        total: countResult.total,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (err) {
    next(err);
  }
}

async function getArticleById(req, res, next) {
  try {
    const { id } = req.params;

    const article = await getQuery(`
      SELECT a.*, c.name as category_name, u.nickname as author_name, u.avatar as author_avatar
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN users u ON a.author_id = u.id
      WHERE a.id = ?
    `, [id]);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    await runQuery('UPDATE articles SET views = views + 1 WHERE id = ?', [id]);
    article.views += 1;

    const tags = await allQuery(`
      SELECT t.* FROM tags t
      JOIN article_tags at ON t.id = at.tag_id
      WHERE at.article_id = ?
    `, [id]);
    article.tags = tags;

    res.json({
      success: true,
      data: article
    });
  } catch (err) {
    next(err);
  }
}

async function createArticle(req, res, next) {
  try {
    const { title, content, excerpt, cover_image, category_id, status, tags } = req.body;
    const author_id = req.user.id;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: '文章标题不能为空'
      });
    }

    const result = await runQuery(`
      INSERT INTO articles (title, content, excerpt, cover_image, category_id, author_id, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [title, content || null, excerpt || null, cover_image || null, category_id || null, author_id, status || 'draft']);

    const articleId = result.lastID;

    if (tags && Array.isArray(tags) && tags.length > 0) {
      for (let tagName of tags) {
        let tag = await getQuery('SELECT * FROM tags WHERE name = ?', [tagName]);
        if (!tag) {
          const tagResult = await runQuery('INSERT INTO tags (name) VALUES (?)', [tagName]);
          tag = { id: tagResult.lastID, name: tagName };
        }
        await runQuery('INSERT OR IGNORE INTO article_tags (article_id, tag_id) VALUES (?, ?)', [articleId, tag.id]);
      }
    }

    res.status(201).json({
      success: true,
      message: '文章创建成功',
      data: {
        articleId: articleId
      }
    });
  } catch (err) {
    next(err);
  }
}

async function updateArticle(req, res, next) {
  try {
    const { id } = req.params;
    const { title, content, excerpt, cover_image, category_id, status, tags } = req.body;

    const article = await getQuery('SELECT * FROM articles WHERE id = ?', [id]);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    const fields = [];
    const values = [];

    if (title !== undefined) {
      fields.push('title = ?');
      values.push(title);
    }
    if (content !== undefined) {
      fields.push('content = ?');
      values.push(content);
    }
    if (excerpt !== undefined) {
      fields.push('excerpt = ?');
      values.push(excerpt);
    }
    if (cover_image !== undefined) {
      fields.push('cover_image = ?');
      values.push(cover_image);
    }
    if (category_id !== undefined) {
      fields.push('category_id = ?');
      values.push(category_id);
    }
    if (status !== undefined) {
      fields.push('status = ?');
      values.push(status);
    }

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有需要更新的字段'
      });
    }

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    await runQuery(
      `UPDATE articles SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    if (tags !== undefined) {
      await runQuery('DELETE FROM article_tags WHERE article_id = ?', [id]);
      
      if (Array.isArray(tags) && tags.length > 0) {
        for (let tagName of tags) {
          let tag = await getQuery('SELECT * FROM tags WHERE name = ?', [tagName]);
          if (!tag) {
            const tagResult = await runQuery('INSERT INTO tags (name) VALUES (?)', [tagName]);
            tag = { id: tagResult.lastID, name: tagName };
          }
          await runQuery('INSERT INTO article_tags (article_id, tag_id) VALUES (?, ?)', [id, tag.id]);
        }
      }
    }

    res.json({
      success: true,
      message: '文章更新成功'
    });
  } catch (err) {
    next(err);
  }
}

async function deleteArticle(req, res, next) {
  try {
    const { id } = req.params;

    const article = await getQuery('SELECT * FROM articles WHERE id = ?', [id]);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    await runQuery('DELETE FROM article_tags WHERE article_id = ?', [id]);
    await runQuery('DELETE FROM comments WHERE article_id = ?', [id]);
    await runQuery('DELETE FROM articles WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '文章删除成功'
    });
  } catch (err) {
    next(err);
  }
}

async function getArchives(req, res, next) {
  try {
    const archives = await allQuery(`
      SELECT 
        strftime('%Y', created_at) as year,
        strftime('%m', created_at) as month,
        COUNT(*) as count
      FROM articles
      WHERE status = 'published'
      GROUP BY year, month
      ORDER BY year DESC, month DESC
    `);

    res.json({
      success: true,
      data: archives
    });
  } catch (err) {
    next(err);
  }
}

export {
  getArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  getArchives
};
