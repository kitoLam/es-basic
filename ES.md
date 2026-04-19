# Elasticsearch Implementation Guide for Gym Cali

This document provides a comprehensive guide to implementing a keyword search feature that handles typos (fuzzy search) using Elasticsearch.

## 1. Elasticsearch Pre-knowledge

Before diving into the implementation, it's essential to understand how Elasticsearch (ES) structured and how it processes data.

### Core Terminology
- **Document**: The basic unit of information in ES, represented as a JSON object. Think of it as a row in a relational database.
- **Index**: A collection of documents that have similar characteristics. Think of it as a table.
- **Mapping**: The process of defining how a document, and the fields it contains, are stored and indexed (Schema).
- **Field**: Documents contain fields (Key-Value pairs).

### The Inverted Index
ES uses a data structure called an **Inverted Index**. Instead of searching the text itself, it searches an index of words. 
- **Example**: If you index "Cali Gym" and "Power Gym", the inverted index looks like:
  - `Cali` -> Document 1
  - `Gym` -> Document 1, Document 2
  - `Power` -> Document 2

### Analysis & Analyzers
When you index a document, the text fields go through an **Analyzer**:
1. **Character Filters**: Strip HTML or convert `&` to `and`.
2. **Tokenizer**: Splits the string into tokens (e.g., "Cali Gym" -> ["cali", "gym"]).
3. **Token Filters**: Lowercasing, removing stop words (the, a, is), and stemming (running -> run).

---

## 2. Implementing Keyword Search with Typo Tolerance

Handling typos in Elasticsearch is primarily achieved using **Fuzzy Matching**.

### How Fuzziness Works (Levenshtein Distance)
ES uses the **Levenshtein distance** to calculate how many "edits" are needed to turn one word into another.
- **Insertion**: `gyme` -> `gym` (1 edit)
- **Deletion**: `gy` -> `gym` (1 edit)
- **Substitution**: `gim` -> `gym` (1 edit)
- **Transposition**: `gmy` -> `gym` (1 edit)

### The `match` Query with `fuzziness`
The most effective way to handle typos is using the `match` query with the `fuzziness` parameter.

```json
{
  "query": {
    "match": {
      "name": {
        "query": "gymm",
        "fuzziness": "AUTO",
        "prefix_length": 2
      }
    }
  }
}
```

#### Key Parameters:
- **`fuzziness: "AUTO"`**: Recommended default.
  - 0..2 characters: must match exactly.
  - 3..5 characters: 1 edit allowed.
  - 6+ characters: 2 edits allowed.
- **`prefix_length`**: The number of initial characters which must be matched exactly. Setting this to `2` or `3` significantly improves performance and reduces irrelevant results (e.g., "apple" matching "apply").

---

## 3. Advanced Strategy: Multi-field Mapping

To allow both exact matching (for filtering) and fuzzy search, we should use **Multi-fields**.

### Mapping Example
```json
PUT /gyms
{
  "mappings": {
    "properties": {
      "name": {
        "type": "text",
        "fields": {
          "keyword": {
            "type": "keyword",
            "ignore_above": 256
          }
        }
      },
      "description": {
        "type": "text"
      }
    }
  }
}
```
- Use `name` for fuzzy full-text search.
- Use `name.keyword` for exact matches, sorting, and aggregations.

---

## 4. Implementation Steps (Node.js)

### Step 1: Install Dependencies
```bash
npm install @elastic/elasticsearch
```

### Step 2: Client Setup
```typescript
import { Client } from '@elastic/elasticsearch';

const client = new Client({
  node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
  auth: {
    username: 'elastic',
    password: 'your_password'
  }
});
```

### Step 3: Search Implementation
Here is a sample function to search for gyms with typo tolerance:

```typescript
async function searchGyms(keyword: string) {
  const result = await client.search({
    index: 'gyms',
    query: {
      bool: {
        should: [
          {
            match: {
              name: {
                query: keyword,
                fuzziness: "AUTO",
                boost: 2 // Give higher priority to name matches
              }
            }
          },
          {
            match: {
              description: {
                query: keyword,
                fuzziness: "AUTO"
              }
            }
          }
        ]
      }
    }
  });

  return result.hits.hits;
}
```

---

## 5. Summary Checklist for Best UX
1. [ ] **Use `AUTO` fuzziness** for most fields.
2. [ ] **Set `prefix_length: 2`** to avoid matching completely different words.
3. [ ] **Use Multi-fields** if you need sorting or filtering on searched terms.
4. [ ] **Async Indexing**: Ensure your Search Index stays in sync with your PostgreSQL database (typically using TypeORM Subscribers or a job queue).
5. [ ] **Search-as-you-type**: For a better "keyword" search, consider mapping fields as `search_as_you_type` to provide autocomplete results while the user is typing.
