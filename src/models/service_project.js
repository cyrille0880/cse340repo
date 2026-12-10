import db from './db.js'

const getAllprojects= async() => {
    const query = `
        SELECT project_id, organization_id, title, description, location,project_date
      FROM public.service_project;
    `;

    const result = await db.query(query);

    return result.rows;
}

const getUpcomingProjects = async (number_of_projects) => {
    if (!Number.isInteger(number_of_projects) || number_of_projects < 0) {
        throw new RangeError('number_of_projects must be a non-negative integer');
    }

    const query = `
        SELECT
            sp.project_id,
            sp.title,
            sp.description,
            TO_CHAR(sp.project_date, 'YYYY-MM-DD') AS date,
            sp.location,
            sp.organization_id,
            o.name AS organization_name
        FROM public.service_project AS sp
        JOIN public.organization AS o
            ON o.organization_id = sp.organization_id
        WHERE sp.project_date >= CURRENT_DATE
        ORDER BY sp.project_date ASC
        LIMIT $1;
    `;

    const result = await db.query(query, [number_of_projects]);
    return result.rows;
};

const getProjectDetails = async (id) => {
    const query = `
        SELECT
            sp.project_id,
            sp.title,
            sp.description,
            TO_CHAR(sp.project_date, 'YYYY-MM-DD') AS date,
            sp.location,
            sp.organization_id,
            o.name AS organization_name
        FROM public.service_project AS sp
        JOIN public.organization AS o
            ON o.organization_id = sp.organization_id
        WHERE sp.project_id = $1;
    `;

    const result = await db.query(query, [id]);
    return result.rows[0] ?? null;
};




const getProjectsByOrganizationId = async (organizationId) => {
    const query = `
        SELECT
            project_id,
            organization_id,
            title,
            description,
            location,
            project_date
        FROM public.service_project
        WHERE organization_id = $1
        ORDER BY project_date;
    `;

    const result = await db.query(query, [organizationId]);
    return result.rows;
};

const addVolunteerToProject = async (userId, projectId) => {
    const query = `
        INSERT INTO public.service_project_volunteer (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT (project_id, user_id) DO NOTHING;
    `;

    const result = await db.query(query, [userId, projectId]);
    return result.rowCount > 0;
};

const removeVolunteerFromProject = async (userId, projectId) => {
    const query = `
        DELETE FROM public.service_project_volunteer
        WHERE user_id = $1 AND project_id = $2;
    `;

    const result = await db.query(query, [userId, projectId]);
    return result.rowCount > 0;
};

const getProjectsByVolunteerId = async (userId) => {
    const query = `
        SELECT
            sp.project_id,
            sp.organization_id,
            sp.title,
            sp.description,
            sp.location,
            TO_CHAR(sp.project_date, 'YYYY-MM-DD') AS date,
            o.name AS organization_name
        FROM public.service_project_volunteer AS spv
        JOIN public.service_project AS sp
            ON sp.project_id = spv.project_id
        JOIN public.organization AS o
            ON o.organization_id = sp.organization_id
        WHERE spv.user_id = $1
        ORDER BY sp.project_date ASC, sp.project_id ASC;
    `;

    const result = await db.query(query, [userId]);
    return result.rows;
};

const createProject = async (title, description, location, date, organizationId) => {
    const query = `
            INSERT INTO public.service_project (title, description, location, project_date, organization_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING project_id;
    `;

    const queryParams = [title, description, location, date, organizationId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create project');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new project with ID:', result.rows[0].project_id);
    }

    return result.rows[0].project_id;
}

const updateProject = async (projectId, title, description, location, date, organizationId) => {
    const query = `
        UPDATE public.service_project
        SET title = $1, description = $2, location = $3, project_date = $4, organization_id = $5
        WHERE project_id = $6
        RETURNING project_id;
    `;

    const queryParams = [title, description, location, date, organizationId, projectId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Project not found');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Updated project with ID:', projectId);
    }

    return result.rows[0].project_id;
};




export {
    getAllprojects,
    getUpcomingProjects,
    getProjectDetails,
    getProjectsByOrganizationId,
    addVolunteerToProject,
    removeVolunteerFromProject,
    getProjectsByVolunteerId,
    createProject,
    updateProject

};