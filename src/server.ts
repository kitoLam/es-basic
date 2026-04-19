import { app } from "./app";
import { checkElasticsearchConnection } from "./configs/database/elasticsearch";
import { envConfig } from "./configs/env/env.config";
const startServer = async () => {
    try {
        // await connectDatabase();
        await checkElasticsearchConnection();
        // Start server
        app.listen(envConfig.port, () => {
            console.log(`🚀 Server running on port ${envConfig.port}`);
            console.log(`📝 Environment: ${envConfig.env}`);
            console.log(
                `🌐 API: http://localhost:${envConfig.port}/api/${envConfig.apiVersion}`
            );
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

void (async () => {
    await startServer();
})();
