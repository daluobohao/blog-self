import { getQuery, runQuery, allQuery } from '../config/database.js';

async function getTags(req, res, next) {
  try {
    const tags = await allQuery(`
      SELECT t.*, COUNT(at.article_id) as article_count
      FROM tags t
      LEFT JOIN article_tags at ON t.id = at.tag_id
      LEFT JOIN articles a ON at.article_id = a.id AND a.status = 'published'
      GROUP BY t.id
      ORDER BY t.created_at DESC
    `);

    res.json({
      success: true,
      data: tags
    });
  } catch (err) {
    next(err);
  }
}

async function getTagById(req, res, next) {
  try {
    const { id } = req.params;

    const tag = await getQuery(`
      SELECT t.*, COUNT(at.article_id) as article_count
      FROM tags t
      LEFT JOIN article_tags at ON t.id = at.tag_id
      WHERE t.id = ?
      GROUP BY t.id
    `, [id]);

    if (!tag) {
      return res.status(404).json({
        success: false,
        message: '标签不存在'
      });
    }

    res.json({
      success: true,
      data: tag
    });
  } catch (err) {
    next(err);
  }
}

async function createTag(req, res, next) {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: '标签名称不能为空'
      });
    }

    const existing = await getQuery('SELECT id FROM tags WHERE name = ?', [name]);
    if (existing) {
      return res.status(400).json({
        success: false,
        message: '标签名称已存在'
      });
    }

    const result = await runQuery('INSERT INTO tags (name) VALUES (?)', [name]);

    res.status(201).json({
      success: true,
      message: '标签创建成功',
      data: {
        tagId: result.lastID
      }
    });
  } catch (err) {
    next(err);
  }
}

async function deleteTag(req, res, next) {
  try {
    const { id } = req.params;

    const tag = await getQuery('SELECT * FROM tags WHERE id = ?', [id]);

    if (!tag) {
      return res.status(404).json({
        success: false,
        message: '标签不存在'
      });
    }

    await runQuery('DELETE FROM article_tags WHERE tag_id = ?', [id]);
    await runQuery('DELETE FROM tags WHERE id = ?', [id]);

    res.json({
      success: true,
      message: '标签删除成功'
    });
  } catch (err) {
    next(err);
  }
}

export {
  getTags,
  getTagById,
  createTag,
  deleteTag
};
