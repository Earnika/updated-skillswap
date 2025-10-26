/**
 * Skill Taxonomy and Category Hierarchy
 * Defines relationships between skills and categories
 */

export const SKILL_TAXONOMY = {
  'Programming': {
    'Web Development': {
      'Frontend': ['React', 'Vue', 'Angular', 'HTML', 'CSS', 'JavaScript', 'TypeScript', 'Svelte', 'Next.js'],
      'Backend': ['Node.js', 'Python', 'Java', 'PHP', 'Ruby', 'Go', 'C#', 'Express', 'Django', 'Flask'],
      'Full Stack': ['MERN', 'MEAN', 'LAMP', 'JAMstack']
    },
    'Mobile Development': {
      'iOS': ['Swift', 'SwiftUI', 'Objective-C'],
      'Android': ['Kotlin', 'Java', 'Android Studio'],
      'Cross-Platform': ['React Native', 'Flutter', 'Ionic', 'Xamarin']
    },
    'Data Science': {
      'Machine Learning': ['TensorFlow', 'PyTorch', 'Scikit-learn', 'Keras'],
      'Data Analysis': ['Pandas', 'NumPy', 'R', 'SQL', 'Excel'],
      'Data Visualization': ['Tableau', 'Power BI', 'D3.js', 'Matplotlib']
    },
    'DevOps': {
      'CI/CD': ['Jenkins', 'GitLab CI', 'GitHub Actions', 'CircleCI'],
      'Cloud': ['AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes'],
      'Monitoring': ['Prometheus', 'Grafana', 'ELK Stack']
    }
  },
  'Design': {
    'UI/UX Design': {
      'Tools': ['Figma', 'Adobe XD', 'Sketch', 'InVision'],
      'Skills': ['User Research', 'Wireframing', 'Prototyping', 'Design Systems']
    },
    'Graphic Design': {
      'Tools': ['Photoshop', 'Illustrator', 'InDesign', 'Canva'],
      'Skills': ['Branding', 'Logo Design', 'Typography', 'Color Theory']
    },
    '3D Design': {
      'Tools': ['Blender', 'Maya', '3ds Max', 'Cinema 4D'],
      'Skills': ['3D Modeling', 'Animation', 'Rendering']
    }
  },
  'Business': {
    'Marketing': {
      'Digital Marketing': ['SEO', 'SEM', 'Social Media Marketing', 'Email Marketing'],
      'Content': ['Content Writing', 'Copywriting', 'Content Strategy'],
      'Analytics': ['Google Analytics', 'Marketing Analytics', 'A/B Testing']
    },
    'Management': {
      'Project Management': ['Agile', 'Scrum', 'Kanban', 'JIRA', 'Asana'],
      'Product Management': ['Product Strategy', 'Roadmapping', 'User Stories'],
      'Leadership': ['Team Management', 'Coaching', 'Strategic Planning']
    },
    'Finance': {
      'Accounting': ['Bookkeeping', 'Financial Reporting', 'Tax Preparation'],
      'Investment': ['Stock Trading', 'Portfolio Management', 'Financial Planning']
    }
  },
  'Languages': {
    'Programming Languages': ['JavaScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin'],
    'Spoken Languages': ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese', 'Arabic', 'Hindi']
  },
  'Creative': {
    'Writing': ['Creative Writing', 'Technical Writing', 'Blogging', 'Journalism'],
    'Music': ['Guitar', 'Piano', 'Singing', 'Music Production', 'DJing'],
    'Video': ['Video Editing', 'Motion Graphics', 'Cinematography', 'YouTube']
  }
};

/**
 * Get all skills in a category
 */
export const getSkillsInCategory = (category) => {
  const skills = [];
  
  const traverse = (obj) => {
    for (const key in obj) {
      if (Array.isArray(obj[key])) {
        skills.push(...obj[key]);
      } else if (typeof obj[key] === 'object') {
        traverse(obj[key]);
      }
    }
  };
  
  if (SKILL_TAXONOMY[category]) {
    traverse(SKILL_TAXONOMY[category]);
  }
  
  return skills;
};

/**
 * Find category for a skill
 */
export const findSkillCategory = (skillName) => {
  const skillLower = skillName.toLowerCase();
  
  const search = (obj, path = []) => {
    for (const key in obj) {
      const currentPath = [...path, key];
      
      if (Array.isArray(obj[key])) {
        if (obj[key].some(skill => skill.toLowerCase() === skillLower)) {
          return currentPath;
        }
      } else if (typeof obj[key] === 'object') {
        const result = search(obj[key], currentPath);
        if (result) return result;
      }
    }
    return null;
  };
  
  return search(SKILL_TAXONOMY);
};

/**
 * Get related skills (same category or subcategory)
 */
export const getRelatedSkills = (skillName, limit = 10) => {
  const categoryPath = findSkillCategory(skillName);
  
  if (!categoryPath) {
    return [];
  }
  
  // Navigate to the category
  let current = SKILL_TAXONOMY;
  for (const cat of categoryPath) {
    current = current[cat];
  }
  
  // Collect all skills in this category
  const relatedSkills = [];
  
  const traverse = (obj) => {
    for (const key in obj) {
      if (Array.isArray(obj[key])) {
        relatedSkills.push(...obj[key].filter(s => s.toLowerCase() !== skillName.toLowerCase()));
      } else if (typeof obj[key] === 'object') {
        traverse(obj[key]);
      }
    }
  };
  
  if (Array.isArray(current)) {
    relatedSkills.push(...current.filter(s => s.toLowerCase() !== skillName.toLowerCase()));
  } else {
    traverse(current);
  }
  
  return relatedSkills.slice(0, limit);
};

/**
 * Check if two skills are in the same category
 */
export const areSkillsRelated = (skill1, skill2) => {
  const cat1 = findSkillCategory(skill1);
  const cat2 = findSkillCategory(skill2);
  
  if (!cat1 || !cat2) return false;
  
  // Check if they share at least one category level
  for (let i = 0; i < Math.min(cat1.length, cat2.length); i++) {
    if (cat1[i] === cat2[i]) {
      return true;
    }
  }
  
  return false;
};

/**
 * Get complementary skills (skills that work well together)
 */
export const getComplementarySkills = (skillName) => {
  const complementaryMap = {
    // Frontend + Backend
    'React': ['Node.js', 'Express', 'MongoDB', 'GraphQL', 'TypeScript'],
    'Vue': ['Node.js', 'Express', 'Firebase', 'TypeScript'],
    'Angular': ['TypeScript', 'Node.js', 'RxJS', 'NgRx'],
    
    // Backend + Database
    'Node.js': ['MongoDB', 'PostgreSQL', 'Express', 'React', 'Docker'],
    'Python': ['Django', 'Flask', 'PostgreSQL', 'Machine Learning', 'Data Analysis'],
    'Java': ['Spring Boot', 'MySQL', 'Hibernate', 'Docker', 'Kubernetes'],
    
    // Design + Development
    'Figma': ['React', 'CSS', 'UI/UX Design', 'Prototyping'],
    'Adobe XD': ['HTML', 'CSS', 'JavaScript', 'UI/UX Design'],
    
    // DevOps combinations
    'Docker': ['Kubernetes', 'CI/CD', 'AWS', 'Linux'],
    'Kubernetes': ['Docker', 'AWS', 'Terraform', 'Prometheus'],
    
    // Data Science combinations
    'Machine Learning': ['Python', 'TensorFlow', 'PyTorch', 'Data Analysis'],
    'Data Analysis': ['Python', 'SQL', 'Pandas', 'Data Visualization'],
    
    // Marketing combinations
    'SEO': ['Content Writing', 'Google Analytics', 'Social Media Marketing'],
    'Content Writing': ['SEO', 'Copywriting', 'Social Media Marketing']
  };
  
  return complementaryMap[skillName] || [];
};

/**
 * Calculate category similarity score
 */
export const calculateCategorySimilarity = (skill1, skill2) => {
  const cat1 = findSkillCategory(skill1);
  const cat2 = findSkillCategory(skill2);
  
  if (!cat1 || !cat2) return 0;
  
  // Count matching category levels
  let matchingLevels = 0;
  for (let i = 0; i < Math.min(cat1.length, cat2.length); i++) {
    if (cat1[i] === cat2[i]) {
      matchingLevels++;
    } else {
      break;
    }
  }
  
  // Score based on depth of match
  if (matchingLevels === 0) return 0;
  if (matchingLevels === 1) return 30; // Same top-level category
  if (matchingLevels === 2) return 60; // Same subcategory
  return 90; // Same detailed category
};

/**
 * Get skill suggestions based on user's existing skills
 */
export const suggestSkillsToLearn = (existingSkills, limit = 5) => {
  const suggestions = new Set();
  
  existingSkills.forEach(skill => {
    // Add complementary skills
    const complementary = getComplementarySkills(skill.name);
    complementary.forEach(s => suggestions.add(s));
    
    // Add related skills
    const related = getRelatedSkills(skill.name, 3);
    related.forEach(s => suggestions.add(s));
  });
  
  // Remove skills user already has
  const existingSkillNames = new Set(existingSkills.map(s => s.name.toLowerCase()));
  const filtered = Array.from(suggestions).filter(
    skill => !existingSkillNames.has(skill.toLowerCase())
  );
  
  return filtered.slice(0, limit);
};

/**
 * Get all top-level categories
 */
export const getTopLevelCategories = () => {
  return Object.keys(SKILL_TAXONOMY);
};

/**
 * Get subcategories for a top-level category
 */
export const getSubcategories = (topCategory) => {
  if (!SKILL_TAXONOMY[topCategory]) return [];
  
  const subcategories = [];
  const traverse = (obj, depth = 0) => {
    if (depth > 2) return; // Limit depth
    
    for (const key in obj) {
      if (!Array.isArray(obj[key])) {
        subcategories.push(key);
        traverse(obj[key], depth + 1);
      }
    }
  };
  
  traverse(SKILL_TAXONOMY[topCategory]);
  return subcategories;
};

export default {
  SKILL_TAXONOMY,
  getSkillsInCategory,
  findSkillCategory,
  getRelatedSkills,
  areSkillsRelated,
  getComplementarySkills,
  calculateCategorySimilarity,
  suggestSkillsToLearn,
  getTopLevelCategories,
  getSubcategories
};
