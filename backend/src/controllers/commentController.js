import { getQuery, runQuery, allQuery } from '../config/database.js';

async function getComments(req, res, next) {
  try {
    const { article_id, page = 1, pageSize = 20, status } = req.query;
    const offset = (page - 1) * pageSize;

    let whereConditions = [];
    let params = [];

    if (article_id) {
      whereConditions.push('c.article_id = ?');
      params.push(article_id);
    }

    if (status) {
      whereConditions.push('c.status = ?');
      params.push(status);
    } else if (!req.user) {
      whereConditions.push('c.status = ?');
      params.push('approved');
    }

    const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

    const countResult = await getQuery(`
      SELECT COUNT(*) as total FROM comments c ${whereClause}
    `, params);

    const comments = await allQuery(`
      SELECT c.*, a.title as article_title
      FROM comments c
      LEFT JOIN articles a ON c.article_id = a.id
      ${whereClause}
      ORDER BY c.created_at DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(pageSize), offset]);

    res.json({
      success: true,
      data: {
        list: comments,
        total: countResult.total,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (err) {
    next(err);
  }
}

async function createComment(req, res, next) {
  try {
    const { article_id, nickname, email, content, parent_id } = req.body;
    const userId = req.user ? req.user.id : null;

    if (!article_id || !nickname || !content) {
      return res.status(400).json({
        success: false,
        message: '文章ID、昵称和评论内容不能为空'
      });
    }

    const article = await getQuery('SELECT * FROM articles WHERE id = ? AND status = ?', [article_id, 'published']);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: '文章不存在或未发布'
      });
    }

    const result = await runQuery(`
      INSERT INTO comments (article_id, user_id, nickname, email, content, parent_id, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [article_id, userId, nickname, email || null, content, parent_id || 0, 'pending']);

    res.status(201).json({
      success: true,
      message: '评论提交成功，等待审核',
      data: {
        commentId: result.lastID
      }
    });
  } catch (err) {
    next(err);
  }
}

async function updateCommentStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: '无效的评论状态'
      });
    }

    const comment = await getQuery('SELECT * FROM comments WHERE id = ?', [id]);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: '评论不存在'
      });
    }

    await runQuery('UPDATE comments SET status = ? WHERE id = ?', [status, id]);

    res.json({
      success: true,
      message: '评论状态更新成功'
    });
  } catch (err) {
    next(err);
  }
}

async function deleteComment(req, res, next) {
  try {
    const { id } = req.params;

    const comment = await getQuery('SELECT * FROM comments WHERE id = ?', [id]);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: '评论不存在'
      });
    }

    await runQuery('DELETE FROM comments WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '评论删除成功'
    });
  } catch (err) {
    next(err);
  }
}

export {
  getComments,
  createComment,
  updateCommentStatus,
  deleteComment
};
