import {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    getProjectsByCategoryId,
    getCategoriesByProjectId,
    assignCategoryToProject,
    updateCategoryAssignments
} from '../models/categories.js';
import { getProjectDetails } from '../models/service_project.js';

const showCategoriesPage = async (req, res) => {
    const categories = await getAllCategories();
    const title = 'Service Categories';

    res.render('categories', { title, categories });
};

const showCategoryDetailsPage = async (req, res) => {
    const category = await getCategoryById(req.params.id);
    if (!category) {
        return res.status(404).send('Service category not found');
    }

    const projects = await getProjectsByCategoryId(req.params.id);
    const title = 'Service Category Details';

    res.render('category', { title, category, projects });
};

const showNewCategoryForm = async (req, res) => {
    const title = 'Create New Category';
    res.render('new-category', { title });
};

const processNewCategoryForm = async (req, res) => {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    if (name.length < 3 || name.length > 100) {
        req.flash('error', 'Category name must be between 3 and 100 characters.');
        return res.redirect('/new-category');
    }

    try {
        await createCategory(name);
        req.flash('success', 'Category created successfully.');
        res.redirect('/categories');
    } catch (error) {
        if (error.code === '23505') {
            req.flash('error', 'A category with that name already exists.');
        } else {
            console.error('Error creating category:', error);
            req.flash('error', 'There was an error creating the category.');
        }
        res.redirect('/new-category');
    }
};

const showEditCategoryForm = async (req, res) => {
    const category = await getCategoryById(req.params.id);
    if (!category) {
        return res.status(404).send('Service category not found');
    }

    const title = 'Edit Category';
    res.render('edit-category', { title, category });
};

const processEditCategoryForm = async (req, res) => {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    if (name.length < 3 || name.length > 100) {
        req.flash('error', 'Category name must be between 3 and 100 characters.');
        return res.redirect(`/edit-category/${req.params.id}`);
    }

    try {
        const categoryId = await updateCategory(req.params.id, name);
        req.flash('success', 'Category updated successfully.');
        res.redirect(`/category/${categoryId}`);
    } catch (error) {
        if (error.code === '23505') {
            req.flash('error', 'A category with that name already exists.');
        } else {
            console.error('Error updating category:', error);
            req.flash('error', 'There was an error updating the category.');
        }
        res.redirect(`/edit-category/${req.params.id}`);
    }
};


const showAssignCategoriesForm = async (req, res) => {
    const projectId = req.params.projectId;

    const projectDetails = await getProjectDetails(projectId);
    if (!projectDetails) {
        return res.status(404).send('Service project not found');
    }

    const categories = await getAllCategories();
    const assignedCategories = await getCategoriesByProjectId(projectId);

    const title = 'Assign Categories to Project';

    res.render('assign-categories', { title, projectId, projectDetails, categories, assignedCategories });
};

const processAssignCategoriesForm = async (req, res) => {
    const projectId = req.params.projectId;
    const selectedCategoryIds = req.body.categoryIds || [];
    
    // Ensure selectedCategoryIds is an array
    const categoryIdsArray = Array.isArray(selectedCategoryIds) ? selectedCategoryIds : [selectedCategoryIds];
    await updateCategoryAssignments(projectId, categoryIdsArray);
    req.flash('success', 'Categories updated successfully.');
    res.redirect(`/project/${projectId}`);
};

export {
    showCategoriesPage,
    showCategoryDetailsPage,
    showNewCategoryForm,
    processNewCategoryForm,
    showEditCategoryForm,
    processEditCategoryForm,
    showAssignCategoriesForm,
    processAssignCategoriesForm
};
