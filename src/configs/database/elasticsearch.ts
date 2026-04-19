import { Client } from "@elastic/elasticsearch";
import { envConfig } from "../env/env.config";

let client: Client | null = null;

/**
 * Initialize and get the Elasticsearch client instance.
 */
export const getElasticsearchClient = (): Client => {
  if (client) {
    return client;
  }

  const { url, username, password } = envConfig.elasticsearch;

  const clientOptions: any = {
    node: url,
  };

  // Only add auth if both username and password are provided
  if (username && password) {
    clientOptions.auth = {
      username,
      password,
    };
  }

  client = new Client({
    node: "http://localhost:9200",
  });

  return client;
};

/**
 * Check the connection to Elasticsearch.
 */
export const checkElasticsearchConnection = async (): Promise<boolean> => {
  try {
    const esClient = getElasticsearchClient();
    // await esClient.ping();
    await testSearch();
    console.log("✅ Elasticsearch connected successfully:");
    return true;
  } catch (error) {
    console.error("❌ Failed to connect to Elasticsearch:", error);
    return false;
  }
};

export const testSearch = async (): Promise<void> => {
  const esClient = getElasticsearchClient();
  if (!esClient) return;
  const items = await esClient.search({
    index: "vocab_db",
    body: {
      query: {
        fuzzy: {
          word: {
            value: "appreciate",
            prefix_length: 2,
            fuzziness: 2,
          },
        },
      },
    },
  });
  console.log(items.body.hits);
};
