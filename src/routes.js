
import express from 'express';

import { showHomePage } from './models/controllers/index.js';
import {
    showOrganizationsPage,
    showOrganizationDetailsPage
} from './models/controllers/organizations.js';
import {
    showProjectsPage,
    showProjectDetailsPage
} from './models/controllers/service_project.js';
import {
    showCategoriesPage,
    showCategoryDetailsPage
} from './models/controllers/categories.js';
import { testErrorPage } from './models/controllers/errors.js';


const router = express.Router();

router.get('/', showHomePage);
router.get('/organizations', showOrganizationsPage);
router.get('/projects', showProjectsPage);
router.get('/project/:id', showProjectDetailsPage);
router.get('/categories', showCategoriesPage);
router.get('/category/:id', showCategoryDetailsPage);
router.get('/test-error', testErrorPage);
router.get('/organization/:id', showOrganizationDetailsPage);


export default router;