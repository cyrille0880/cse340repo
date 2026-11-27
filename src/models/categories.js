import db from './db.js'

const getAllCategories = async() => {
    const query = `
    SELECT
        c.category_id,
        c.name,
        COALESCE(
            array_agg(sp.title ORDER BY sp.title)
                FILTER (WHERE sp.project_id IS NOT NULL),
            ARRAY[]::varchar[]
        ) AS project_titles
    FROM public.category c
    LEFT JOIN public.service_project_category spc
        ON spc.category_id = c.category_id
    LEFT JOIN public.service_project sp
        ON sp.project_id = spc.project_id
    GROUP BY c.category_id, c.name
    ORDER BY c.name;
`;

    const result = await db.query(query);

    return result.rows;
}

const getCategoryById = async (categoryId) => {
    const query = `
        SELECT category_id, name
        FROM public.category
        WHERE category_id = $1;
    `;

    const result = await db.query(query, [categoryId]);
    return result.rows[0] ?? null;
};

const getCategoriesByProjectId = async (projectId) => {
    const query = `
        SELECT c.category_id, c.name
        FROM public.category c
        JOIN public.service_project_category spc
            ON spc.category_id = c.category_id
        WHERE spc.project_id = $1
        ORDER BY c.name;
    `;

    const result = await db.query(query, [projectId]);
    return result.rows;
};

const getProjectsByCategoryId = async (categoryId) => {
    const query = `
        SELECT
            sp.project_id,
            sp.organization_id,
            sp.title,
            sp.description,
            sp.location,
            sp.project_date AS date,
            o.name AS organization_name
        FROM public.service_project sp
        JOIN public.service_project_category spc
            ON spc.project_id = sp.project_id
        JOIN public.organization o
            ON o.organization_id = sp.organization_id
        WHERE spc.category_id = $1
        ORDER BY sp.project_date ASC;
    `;

    const result = await db.query(query, [categoryId]);
    return result.rows;
};

export {
    getAllCategories,
    getCategoryById,
    getCategoriesByProjectId,
    getProjectsByCategoryId
};