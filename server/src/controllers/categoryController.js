import {
  getCategoryBySlug,
  getSubcategoriesBySlug,
  listCategories,
} from '../services/categoryService.js';

export async function getCategoriesController(_req, res, next) {
  try {
    const payload = await listCategories();
    return res.status(200).json({
      success: true,
      ...payload,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getCategoryBySlugController(req, res, next) {
  try {
    const payload = await getCategoryBySlug(req.params.slug);
    if (!payload) {
      return res.status(404).json({
        success: false,
        message: `Category not found: ${req.params.slug}`,
      });
    }
    return res.status(200).json({
      success: true,
      ...payload,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getSubcategoriesController(req, res, next) {
  try {
    const payload = await getSubcategoriesBySlug(req.params.slug);
    if (!payload) {
      return res.status(404).json({
        success: false,
        message: `Category not found: ${req.params.slug}`,
      });
    }
    return res.status(200).json({
      success: true,
      ...payload,
    });
  } catch (error) {
    return next(error);
  }
}
