import {
    getProjectDetails,
    getUpcomingProjects,
    createProject,
    updateProject,
    addVolunteerToProject,
    removeVolunteerFromProject,
    getProjectsByVolunteerId,
} from '../models/service_project.js';
import { getAllOrganizations } from '../models/organizations.js';
import { getCategoriesByProjectId } from '../models/categories.js';
import { body, validationResult } from 'express-validator';

const projectValidation = [
    body('title')
        .trim()
        .notEmpty().withMessage('Title is required')
        .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
    body('description')
        .trim()
        .notEmpty().withMessage('Description is required')
        .isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
    body('location')
        .trim()
        .notEmpty().withMessage('Location is required')
        .isLength({ max: 200 }).withMessage('Location must be less than 200 characters'),
    body('date')
        .notEmpty().withMessage('Date is required')
        .isISO8601().withMessage('Date must be a valid date format'),
    body('organizationId')
        .notEmpty().withMessage('Organization is required')
        .isInt().withMessage('Organization must be a valid integer')
];

const NUMBER_OF_UPCOMING_PROJECTS = 5;

const showProjectsPage = async (req, res) => {
    const projects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
    const title = 'Upcoming Service Projects';

    res.render('projects', { title, projects });
};

const showProjectDetailsPage = async (req, res) => {
    const project = await getProjectDetails(req.params.id);
    if (!project) {
        return res.status(404).send('Service project not found');
    }

    const categories = await getCategoriesByProjectId(req.params.id);
    const userId = req.session?.user?.user_id;
    const volunteeredProjects = userId ? await getProjectsByVolunteerId(userId) : [];
    const isVolunteering = volunteeredProjects.some(
        volunteeredProject => Number(volunteeredProject.project_id) === Number(project.project_id)
    );
    const title = 'Service Project Details';
    res.render('project', { title, project, categories, isVolunteering });
};

const processVolunteerSignup = async (req, res) => {
    const project = await getProjectDetails(req.params.id);
    if (!project) {
        return res.status(404).send('Service project not found');
    }

    const added = await addVolunteerToProject(req.session.user.user_id, project.project_id);
    req.flash('success', added ? 'You are now volunteering for this project.' : 'You are already volunteering for this project.');
    res.redirect(`/project/${project.project_id}`);
};

const processVolunteerRemoval = async (req, res) => {
    const project = await getProjectDetails(req.params.id);
    if (!project) {
        return res.status(404).send('Service project not found');
    }

    const removed = await removeVolunteerFromProject(req.session.user.user_id, project.project_id);
    req.flash('success', removed ? 'You are no longer volunteering for this project.' : 'You were not signed up for this project.');
    res.redirect(`/project/${project.project_id}`);
};


const showNewProjectForm = async (req, res) => {
    const organizations = await getAllOrganizations();
    const title = 'Add New Service Project';

    res.render('new-project', { title, organizations });
}

const showEditProjectForm = async (req, res) => {
    const project = await getProjectDetails(req.params.id);
    if (!project) {
        return res.status(404).send('Service project not found');
    }

    const organizations = await getAllOrganizations();
    const title = 'Edit Service Project';
    res.render('edit-project', { title, project, organizations });
};

const processNewProjectForm = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        errors.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect('/new-project');
    }

    // Extract form data from req.body
    const { title, description, location, date, organizationId } = req.body;

    try {
        // Create the new project in the database
        const newProjectId = await createProject(title, description, location, date, organizationId);

        req.flash('success', 'New service project created successfully!');
        res.redirect(`/project/${newProjectId}`);
    } catch (error) {
        console.error('Error creating new project:', error);
        req.flash('error', 'There was an error creating the service project.');
        res.redirect('/new-project');
    }
}

const processEditProjectForm = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        errors.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect(`/edit-project/${req.params.id}`);
    }

    const { title, description, location, date, organizationId } = req.body;

    try {
        const projectId = await updateProject(
            req.params.id,
            title,
            description,
            location,
            date,
            organizationId
        );

        req.flash('success', 'Service project updated successfully!');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error updating service project:', error);
        req.flash('error', 'There was an error updating the service project.');
        res.redirect(`/edit-project/${req.params.id}`);
    }
};

export {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm,
    processVolunteerSignup,
    processVolunteerRemoval,
    projectValidation
};
