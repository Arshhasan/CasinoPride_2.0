const dbConnection = {
    host: "localhost",
    port: 3306,
    user: "root",
    password: "qwerty",
    database: "casinopride2_local",
    charset: "utf8",
};

const knex = require("knex")({
    client: "mysql2",
    connection: dbConnection,
});

async function debugData() {
    try {
        console.log("--- Debugging Categories ---");
        const catResult = await knex.raw(`CALL usp_get_category_master()`);
        const categories = catResult[0][0];

        if (categories && categories.length > 0) {
            console.log(`Found ${categories.length} categories.`);
            console.log(`Category Object Keys: ${Object.keys(categories[0]).join(", ")}`);

            // Print first category to check structure
            console.log("First Category Sample:", JSON.stringify(categories[0], null, 2));
        } else {
            console.log("No categories found.");
        }

        console.log("\n--- Debugging User ID 2 ---");
        const userResult = await knex.raw(`CALL usp_get_user_by_Id(2)`);
        const users = userResult[0][0];

        if (users && users.length > 0) {
            const user = users[0];
            console.log(`User.CategoryId: '${user.CategoryId}'`);

            if (categories && categories.length > 0) {
                // Try verification with presumed keys
                if (user.CategoryId) {
                    const idKey = Object.keys(categories[0])[0]; // Assumption or check
                    console.log(`Attempting match using key '${idKey}'...`);

                    // Dynamic check
                    const match = categories.find(c => String(c[idKey]) === String(user.CategoryId));
                    if (match) {
                        console.log(`MATCH FOUND!`);
                    } else {
                        console.log(`NO MATCH FOUND even with dynamic key check.`);
                    }
                }
            }

        } else {
            console.log("User ID 2 not found.");
        }

    } catch (error) {
        console.error("Debug Error:", error);
    } finally {
        knex.destroy();
    }
}

debugData();
