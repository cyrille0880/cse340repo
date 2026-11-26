
import { getAllprojects } from '../service_project.js';

const showProjectsPage = async (req, res) => {
    const projects = await getAllprojects();
    const title = 'Service Projects';

    res.render('projects', { title, projects });
};

export { showProjectsPage };