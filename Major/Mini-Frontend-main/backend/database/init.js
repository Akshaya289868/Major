const { connectDB, initializeDefaultDepartments } = require('./models');

const initDatabase = async () => {
    await connectDB();
    await initializeDefaultDepartments();
};

module.exports = {
    initDatabase
};
