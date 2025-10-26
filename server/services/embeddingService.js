import axios from 'axios';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/embeddings';

// Cache for embeddings to reduce API calls
const embeddingCache = new Map();

/**
 * Generate embedding vector for text using OpenAI API
 * @param {string} text - Text to generate embedding for
 * @returns {Promise<number[]>} - Embedding vector
 */
export const generateEmbedding = async (text) => {
  if (!text || typeof text !== 'string') {
    throw new Error('Invalid text provided for embedding generation');
  }

  // Check cache first
  const cacheKey = text.toLowerCase().trim();
  if (embeddingCache.has(cacheKey)) {
    return embeddingCache.get(cacheKey);
  }

  if (!OPENAI_API_KEY) {
    console.warn('OpenAI API key not configured. Using fallback embedding.');
    return generateFallbackEmbedding(text);
  }

  try {
    const response = await axios.post(
      OPENAI_API_URL,
      {
        input: text,
        model: 'text-embedding-3-small' // Cost-effective model
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const embedding = response.data.data[0].embedding;
    
    // Cache the result
    embeddingCache.set(cacheKey, embedding);
    
    return embedding;
  } catch (error) {
    console.error('Error generating embedding:', error.message);
    
    // Fallback to simple hash-based embedding
    return generateFallbackEmbedding(text);
  }
};

/**
 * Generate embedding for a skill (name + description + category)
 * @param {Object} skill - Skill object with name, description, category
 * @returns {Promise<number[]>} - Embedding vector
 */
export const generateSkillEmbedding = async (skill) => {
  const text = [
    skill.name,
    skill.description || '',
    skill.category || ''
  ].filter(Boolean).join(' ');

  return await generateEmbedding(text);
};

/**
 * Calculate cosine similarity between two embedding vectors
 * @param {number[]} vec1 - First embedding vector
 * @param {number[]} vec2 - Second embedding vector
 * @returns {number} - Similarity score (0-1)
 */
export const cosineSimilarity = (vec1, vec2) => {
  if (!vec1 || !vec2 || vec1.length !== vec2.length) {
    return 0;
  }

  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;

  for (let i = 0; i < vec1.length; i++) {
    dotProduct += vec1[i] * vec2[i];
    norm1 += vec1[i] * vec1[i];
    norm2 += vec2[i] * vec2[i];
  }

  const magnitude = Math.sqrt(norm1) * Math.sqrt(norm2);
  
  if (magnitude === 0) {
    return 0;
  }

  return dotProduct / magnitude;
};

/**
 * Calculate semantic similarity between two skills
 * @param {Object} skill1 - First skill with embedding
 * @param {Object} skill2 - Second skill with embedding
 * @returns {number} - Similarity score (0-100)
 */
export const calculateSemanticSimilarity = (skill1, skill2) => {
  // Exact name match
  if (skill1.name.toLowerCase() === skill2.name.toLowerCase()) {
    return 100;
  }

  // If embeddings exist, use cosine similarity
  if (skill1.embedding && skill2.embedding) {
    const similarity = cosineSimilarity(skill1.embedding, skill2.embedding);
    return Math.round(similarity * 100);
  }

  // Fallback: simple string similarity
  return calculateStringSimilarity(skill1.name, skill2.name);
};

/**
 * Simple string similarity using Levenshtein distance
 * @param {string} str1 - First string
 * @param {string} str2 - Second string
 * @returns {number} - Similarity score (0-100)
 */
const calculateStringSimilarity = (str1, str2) => {
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();

  if (s1 === s2) return 100;
  if (s1.includes(s2) || s2.includes(s1)) return 70;

  const distance = levenshteinDistance(s1, s2);
  const maxLength = Math.max(s1.length, s2.length);
  const similarity = (1 - distance / maxLength) * 100;

  return Math.round(Math.max(0, similarity));
};

/**
 * Calculate Levenshtein distance between two strings
 */
const levenshteinDistance = (str1, str2) => {
  const matrix = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
};

/**
 * Fallback embedding generation using simple hashing
 * Used when OpenAI API is not available
 */
const generateFallbackEmbedding = (text) => {
  const dimension = 384; // Small dimension for fallback
  const embedding = new Array(dimension).fill(0);
  
  // Simple hash-based embedding
  for (let i = 0; i < text.length; i++) {
    const charCode = text.charCodeAt(i);
    const index = charCode % dimension;
    embedding[index] += 1;
  }
  
  // Normalize
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  if (magnitude > 0) {
    for (let i = 0; i < embedding.length; i++) {
      embedding[i] /= magnitude;
    }
  }
  
  return embedding;
};

/**
 * Batch generate embeddings for multiple texts
 * @param {string[]} texts - Array of texts
 * @returns {Promise<number[][]>} - Array of embedding vectors
 */
export const batchGenerateEmbeddings = async (texts) => {
  const embeddings = [];
  
  for (const text of texts) {
    try {
      const embedding = await generateEmbedding(text);
      embeddings.push(embedding);
    } catch (error) {
      console.error(`Error generating embedding for text: ${text}`, error);
      embeddings.push(generateFallbackEmbedding(text));
    }
  }
  
  return embeddings;
};

/**
 * Find most similar skills from a list
 * @param {Object} targetSkill - Skill to compare against
 * @param {Object[]} skillList - List of skills to search
 * @param {number} limit - Maximum number of results
 * @returns {Object[]} - Array of similar skills with scores
 */
export const findSimilarSkills = (targetSkill, skillList, limit = 5) => {
  const similarities = skillList.map(skill => ({
    skill,
    similarity: calculateSemanticSimilarity(targetSkill, skill)
  }));

  return similarities
    .filter(item => item.similarity > 30) // Minimum 30% similarity
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
};

/**
 * Clear embedding cache (useful for testing or memory management)
 */
export const clearEmbeddingCache = () => {
  embeddingCache.clear();
};

export default {
  generateEmbedding,
  generateSkillEmbedding,
  cosineSimilarity,
  calculateSemanticSimilarity,
  batchGenerateEmbeddings,
  findSimilarSkills,
  clearEmbeddingCache
};
